const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const { put } = require('@vercel/blob');
const { db, initDb } = require('./db');

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'smartkitchen-agent-secure-token-2026';

// Make sure the schema exists before any request is handled (cached per instance)
app.use(async (req, res, next) => {
  try {
    await initDb();
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: 'DB 초기화 실패: ' + err.message });
  }
});

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Uploads go to Vercel Blob (public store). Files are kept in memory only long enough to upload.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB per image
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('이미지 파일만 업로드할 수 있습니다.'));
    }
    cb(null, true);
  }
});

// Auth Middleware
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: '인증 토큰이 필요합니다.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: '유효하지 않거나 만료된 토큰입니다.' });
  }
}

function roleMiddleware(requiredRoles) {
  return (req, res, next) => {
    if (!req.user || !requiredRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: '해당 작업을 수행할 권한이 없습니다.' });
    }
    next();
  };
}

// Wrap async handlers so errors reach the 500 handler
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ==========================================================================
   1. AUTHENTICATION & USER MANAGEMENT
   ========================================================================== */
app.post('/api/auth/login', wrap(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: '아이디와 비밀번호를 입력해주세요.' });
  }

  const { rows } = await db.query('SELECT * FROM users WHERE username = $1', [username]);
  const user = rows[0];
  if (!user) {
    return res.status(401).json({ success: false, message: '존재하지 않는 계정이거나 비밀번호가 일치하지 않습니다.' });
  }

  if (!bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ success: false, message: '비밀번호가 올바르지 않습니다.' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  return res.json({
    success: true,
    token,
    user: { id: user.id, username: user.username, name: user.name, role: user.role }
  });
}));

app.get('/api/auth/me', authMiddleware, wrap(async (req, res) => {
  const { rows } = await db.query('SELECT id, username, name, role, created_at FROM users WHERE id = $1', [req.user.id]);
  if (!rows[0]) return res.status(404).json({ success: false, message: '사용자를 찾을 수 없습니다.' });
  res.json({ success: true, user: rows[0] });
}));

app.get('/api/admin/users', authMiddleware, roleMiddleware(['superadmin']), wrap(async (req, res) => {
  const { rows } = await db.query('SELECT id, username, name, role, created_at FROM users ORDER BY id ASC');
  res.json({ success: true, users: rows });
}));

app.post('/api/admin/users', authMiddleware, roleMiddleware(['superadmin']), wrap(async (req, res) => {
  const { username, password, name, role } = req.body;
  if (!username || !password || !name) {
    return res.status(400).json({ success: false, message: '모든 필수 항목을 입력해주세요.' });
  }
  const existing = await db.query('SELECT id FROM users WHERE username = $1', [username]);
  if (existing.rowCount > 0) {
    return res.status(400).json({ success: false, message: '이미 존재하는 아이디입니다.' });
  }
  const hash = bcrypt.hashSync(password, 10);
  await db.query('INSERT INTO users (username, password, name, role) VALUES ($1, $2, $3, $4)', [
    username, hash, name, role || 'editor'
  ]);
  res.json({ success: true, message: '새 관리자가 성공적으로 등록되었습니다.' });
}));

/* ==========================================================================
   2. PUBLIC CMS API (홈페이지 방문자용 - 배포/승인된 콘텐츠)
   ========================================================================== */
app.get('/api/public/content', wrap(async (req, res) => {
  const { rows } = await db.query('SELECT section_key, published_content, updated_at FROM cms_contents');
  const contents = {};
  for (const row of rows) {
    try {
      contents[row.section_key] = JSON.parse(row.published_content);
    } catch (e) {
      contents[row.section_key] = row.published_content;
    }
  }
  res.json({ success: true, contents });
}));

/* ==========================================================================
   3. ADMIN CMS API (관리자 편집, 임시저장, 승인/게시, 이력/롤백)
   ========================================================================== */
app.get('/api/admin/content', authMiddleware, wrap(async (req, res) => {
  const { rows } = await db.query('SELECT * FROM cms_contents ORDER BY id ASC');
  const sections = rows.map(r => ({
    id: r.id,
    section_key: r.section_key,
    draft_content: JSON.parse(r.draft_content),
    published_content: JSON.parse(r.published_content),
    has_unapproved_changes: Boolean(r.has_unapproved_changes),
    updated_by: r.updated_by,
    updated_at: r.updated_at
  }));
  res.json({ success: true, sections });
}));

app.post('/api/admin/content/draft', authMiddleware, wrap(async (req, res) => {
  const { section_key, content, summary } = req.body;
  if (!section_key || !content) {
    return res.status(400).json({ success: false, message: '섹션 키와 콘텐츠 내용이 필요합니다.' });
  }
  const jsonStr = JSON.stringify(content);
  await db.query(
    `UPDATE cms_contents
     SET draft_content = $1, has_unapproved_changes = 1, updated_by = $2, updated_at = NOW()
     WHERE section_key = $3`,
    [jsonStr, req.user.name, section_key]
  );
  await db.query(
    `INSERT INTO cms_revisions (section_key, version_label, content_json, changed_by, change_summary, action_type)
     VALUES ($1, $2, $3, $4, $5, 'DRAFT_SAVE')`,
    [section_key, `draft-${Date.now()}`, jsonStr, req.user.name, summary || '임시 저장']
  );
  res.json({ success: true, message: `'${section_key}' 임시 저장이 완료되었습니다.` });
}));

app.post('/api/admin/content/publish', authMiddleware, roleMiddleware(['superadmin', 'admin']), wrap(async (req, res) => {
  const { section_key, version_label, summary } = req.body;

  try {
    const { rows } = section_key
      ? await db.query('SELECT * FROM cms_contents WHERE section_key = $1', [section_key])
      : await db.query('SELECT * FROM cms_contents WHERE has_unapproved_changes = 1');

    const label = version_label || `v${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 1000)}`;

    // Single transaction: all sections publish together or not at all
    const client = await db.connect();
    try {
      await client.query('BEGIN');
      for (const row of rows) {
        await client.query(
          `UPDATE cms_contents
           SET published_content = draft_content, has_unapproved_changes = 0, updated_by = $1, updated_at = NOW()
           WHERE id = $2`,
          [req.user.name, row.id]
        );
        await client.query(
          `INSERT INTO cms_revisions (section_key, version_label, content_json, changed_by, change_summary, action_type)
           VALUES ($1, $2, $3, $4, $5, 'PUBLISH_APPROVAL')`,
          [row.section_key, label, row.draft_content, req.user.name, summary || '관리자 승인 및 실서버 배포']
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    res.json({ success: true, message: `총 ${rows.length}개 섹션이 실서비스에 즉시 게시(Publish)되었습니다.`, version: label });
  } catch (err) {
    res.status(500).json({ success: false, message: '배포 실패: ' + err.message });
  }
}));

app.post('/api/admin/content/rollback', authMiddleware, roleMiddleware(['superadmin', 'admin']), wrap(async (req, res) => {
  const { revision_id } = req.body;
  const { rows } = await db.query('SELECT * FROM cms_revisions WHERE id = $1', [revision_id]);
  const rev = rows[0];
  if (!rev) {
    return res.status(404).json({ success: false, message: '해당 버전을 찾을 수 없습니다.' });
  }

  await db.query(
    `UPDATE cms_contents
     SET draft_content = $1, published_content = $1, has_unapproved_changes = 0, updated_by = $2, updated_at = NOW()
     WHERE section_key = $3`,
    [rev.content_json, req.user.name, rev.section_key]
  );
  await db.query(
    `INSERT INTO cms_revisions (section_key, version_label, content_json, changed_by, change_summary, action_type)
     VALUES ($1, $2, $3, $4, $5, 'ROLLBACK')`,
    [rev.section_key, `rollback-to-${rev.version_label}`, rev.content_json, req.user.name, `버전 [${rev.version_label}] 로 롤백 복원`]
  );

  res.json({ success: true, message: `섹션 '${rev.section_key}'이(가) [${rev.version_label}] 버전으로 성공적으로 롤백 복원되었습니다.` });
}));

app.get('/api/admin/revisions', authMiddleware, wrap(async (req, res) => {
  const { section_key } = req.query;
  const params = [];
  let q = 'SELECT * FROM cms_revisions';
  if (section_key) {
    q += ' WHERE section_key = $1';
    params.push(section_key);
  }
  q += ' ORDER BY id DESC LIMIT 50';
  const { rows } = await db.query(q, params);
  res.json({ success: true, revisions: rows });
}));

app.post('/api/admin/upload', authMiddleware, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
}, wrap(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: '업로드할 파일이 없습니다.' });
  }
  const ext = path.extname(req.file.originalname).toLowerCase();
  const pathname = `cms/${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
  const blob = await put(pathname, req.file.buffer, {
    access: 'public',
    contentType: req.file.mimetype,
    addRandomSuffix: false
  });
  res.json({ success: true, fileUrl: blob.url, filename: pathname });
}));

app.get('/api/admin/backup/export', authMiddleware, roleMiddleware(['superadmin', 'admin']), wrap(async (req, res) => {
  const contents = (await db.query('SELECT * FROM cms_contents')).rows;
  const revisions = (await db.query('SELECT * FROM cms_revisions')).rows;
  const inquiries = (await db.query('SELECT * FROM inquiries')).rows;
  const fridgeItems = (await db.query('SELECT * FROM fridge_items')).rows;

  const backupData = {
    timestamp: new Date().toISOString(),
    version: '1.0',
    exportedBy: req.user.username,
    cms_contents: contents,
    cms_revisions: revisions,
    inquiries,
    fridge_items: fridgeItems
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=smartkitchen-backup-${Date.now()}.json`);
  res.send(JSON.stringify(backupData, null, 2));
}));


/* ==========================================================================
   4. INTERACTIVE AGENT & FRIDGE SIMULATION API
   ========================================================================== */
app.get('/api/agent/fridge', wrap(async (req, res) => {
  const { rows } = await db.query('SELECT * FROM fridge_items ORDER BY expiry_date ASC');
  res.json({ success: true, items: rows });
}));

app.post('/api/agent/fridge', wrap(async (req, res) => {
  const { name, category, quantity, expiry_date, storage_type } = req.body;
  if (!name || !expiry_date) {
    return res.status(400).json({ success: false, message: '재료명과 유통기한을 입력해주세요.' });
  }
  const { rows } = await db.query(
    `INSERT INTO fridge_items (name, category, quantity, expiry_date, storage_type)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [name, category || '기타', quantity || '적당량', expiry_date, storage_type || 'cold']
  );
  res.json({ success: true, id: rows[0].id, message: '식재료가 등록되었습니다.' });
}));

app.delete('/api/agent/fridge/:id', wrap(async (req, res) => {
  await db.query('DELETE FROM fridge_items WHERE id = $1', [req.params.id]);
  res.json({ success: true, message: '식재료가 소진/삭제되었습니다.' });
}));

app.post('/api/agent/run-pipeline', wrap(async (req, res) => {
  const startTime = Date.now();
  const { rawInput, inputType, userPreference } = req.body;

  const parserResult = simulateInputParser(rawInput, inputType);
  const { rows: currentFridge } = await db.query('SELECT * FROM fridge_items ORDER BY expiry_date ASC');
  const reasoningResult = simulateReasoningAgent(parserResult, currentFridge, userPreference);

  // Step A: no selection -> return the candidate list only (action step is null).
  // Step B: selectedRecipeId given -> return full detail for that recipe.
  const { selectedRecipeId } = req.body;
  let actionResult = null;
  if (selectedRecipeId) {
    const chosen = reasoningResult.candidates.find(c => c.id === selectedRecipeId);
    const recipe = RECIPE_CATALOG.find(r => r.id === selectedRecipeId);
    if (!chosen || !recipe) {
      return res.status(400).json({ success: false, message: '선택한 레시피를 찾을 수 없거나 알레르기 조건에 맞지 않습니다.' });
    }
    reasoningResult.selectedRecipe = chosen;
    reasoningResult.chefThought = `유통기한이 임박한 재료를 우선 소진하는 메뉴로 "${chosen.title}"을(를) 선택했습니다. ${chosen.reason}`;
    actionResult = simulateActionAgent(recipe, currentFridge);
  }

  const latency = Date.now() - startTime + Math.floor(Math.random() * 400) + 500;

  await db.query(
    `INSERT INTO agent_runs (session_name, input_raw, parsed_result, reasoning_result, action_result, latency_ms, success_score)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      `Session-${Date.now()}`,
      rawInput || '(인벤토리 기반 자율 추천)',
      JSON.stringify(parserResult),
      JSON.stringify(reasoningResult),
      JSON.stringify(actionResult),
      latency,
      0.98
    ]
  );

  res.json({
    success: true,
    latency,
    pipeline: {
      step1_parser: parserResult,
      step2_reasoning: reasoningResult,
      step3_action: actionResult
    }
  });
}));

/* ==========================================================================
   5. INQUIRIES & CONTACT API
   ========================================================================== */
app.post('/api/public/inquiry', wrap(async (req, res) => {
  const { type, name, org_name, contact, email, category, message } = req.body;
  if (!name || !contact || !email) {
    return res.status(400).json({ success: false, message: '이름, 연락처, 이메일은 필수 입력입니다.' });
  }
  await db.query(
    `INSERT INTO inquiries (type, name, org_name, contact, email, category, message)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [type || 'inquiry', name, org_name || '', contact, email, category || '프로젝트 문의', message || '']
  );
  res.json({ success: true, message: '문의가 안전하게 접수되었습니다. 담당자가 확인 후 연락드리겠습니다.' });
}));

app.get('/api/admin/inquiries', authMiddleware, wrap(async (req, res) => {
  const { rows } = await db.query('SELECT * FROM inquiries ORDER BY id DESC');
  res.json({ success: true, inquiries: rows });
}));

app.patch('/api/admin/inquiries/:id/status', authMiddleware, wrap(async (req, res) => {
  const { status } = req.body;
  await db.query('UPDATE inquiries SET status = $1 WHERE id = $2', [status, req.params.id]);
  res.json({ success: true, message: '문의 처리 상태가 변경되었습니다.' });
}));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Error handler (must be after routes)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: '서버 오류: ' + err.message });
});

// Local dev: listen directly. On Vercel, the app is exported as a serverless handler.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`[SmartKitchen Server] Running on http://localhost:${PORT}`);
  });
}




function simulateInputParser(input, type) {
  if (!input || input.trim() === '') {
    return {
      status: 'skipped',
      detectedEntities: [],
      summary: '신규 입력 없이 기존 냉장고 인벤토리를 기반으로 추론을 시작합니다.'
    };
  }

  // Simulated Multimodal OCR / NLP Entity Extraction
  const items = [];
  const lower = input.toLowerCase();
  if (lower.includes('삼겹살') || lower.includes('돼지고기') || lower.includes('목살')) {
    items.push({ name: '돼지고기 목살', qty: '300g', category: '육류', estimatedExpiryDays: 3 });
  }
  if (lower.includes('애호박')) {
    items.push({ name: '애호박', qty: '1개', category: '채소', estimatedExpiryDays: 2 });
  }
  if (lower.includes('양파')) {
    items.push({ name: '양파', qty: '2개', category: '채소', estimatedExpiryDays: 3 });
  }
  if (lower.includes('두부')) {
    items.push({ name: '두부', qty: '1모', category: '유제품/계란', estimatedExpiryDays: 2 });
  }
  if (lower.includes('신김치') || lower.includes('김치')) {
    items.push({ name: '신김치', qty: '1/4포기', category: '양념/가공식품', estimatedExpiryDays: 30 });
  }
  if (lower.includes('된장') || lower.includes('고추장')) {
    items.push({ name: '된장/고추장', qty: '적당량', category: '양념/가공식품', estimatedExpiryDays: 60 });
  }

  if (items.length === 0) {
    items.push({ name: input.slice(0, 15), qty: '1단위', category: '기타', estimatedExpiryDays: 3 });
  }

  return {
    status: 'success',
    inputType: type || 'natural_text',
    detectedEntities: items,
    summary: `자연어/이미지 데이터에서 총 ${items.length}개의 식재료 엔티티를 구조화하였습니다.`
  };
}

// Recipe catalog. `allergens` lists allergy categories the recipe conflicts with.
const RECIPE_CATALOG = [
  {
    id: 'rec_1',
    title: '바삭 애호박 양파 채전 & 비빔장',
    urgentTarget: ['애호박', '양파'],
    matchScore: 96,
    reason: '유통기한 D-1인 애호박과 양파를 100% 전량 소진할 수 있는 최고의 조합입니다.',
    difficulty: '초급 (15분)',
    calories: '320 kcal',
    allergens: ['밀가루'],
    required: ['애호박', '양파', '부침가루', '식용유', '청양고추'],
    steps: [
      '애호박과 양파를 일정한 굵기(0.3cm)로 얇게 채 썰어 볼에 담습니다.',
      '소금 반 티스푼을 넣고 5분간 절인 후, 나오는 수분에 부침가루 3큰술을 뭉치지 않게 버무립니다.',
      '팬에 식용유를 넉넉히 두르고 강불로 예열한 후 중불로 낮추어 반죽을 얇게 폅니다.',
      '가장자리가 노릇해질 때 뒤집어 양면을 바삭하게 구워내면 완성!'
    ],
    cookingTips: '물을 넣지 않고 애호박 자체 수분으로만 반죽하면 더욱 바삭한 식감을 얻을 수 있습니다.'
  },
  {
    id: 'rec_2',
    title: '얼큰 돼지고기 애호박 고추장찌개',
    urgentTarget: ['애호박', '양파', '돼지고기 목살', '두부'],
    matchScore: 94,
    reason: '퇴근 후 따뜻한 국물 요리로 냉장고의 잔여 채소와 두부, 목살을 완벽하게 융합합니다.',
    difficulty: '중급 (25분)',
    calories: '450 kcal',
    allergens: ['대두(콩)'],
    required: ['애호박', '양파', '돼지고기 목살', '두부', '고추장', '청양고추'],
    steps: [
      '돼지고기 목살을 한입 크기로 썰어 참기름에 가볍게 볶아 줍니다.',
      '물 2컵과 고추장 1큰술을 풀어 끓이다가 고기를 넣고 5분간 우립니다.',
      '애호박, 양파, 두부를 먹기 좋은 크기로 썰어 넣고 중불에서 10분 더 끓입니다.',
      '청양고추를 어슷 썰어 올리고 불을 끄면 완성!'
    ],
    cookingTips: '고추장은 한 번에 많이 넣기보다 조금씩 풀어 간을 맞추면 맛의 균형이 좋아집니다.'
  },
  {
    id: 'rec_3',
    title: '담백한 두부 버섯 야채 볶음',
    urgentTarget: ['두부', '양파'],
    matchScore: 89,
    reason: '고단백 저칼로리 식단 유지자에게 최적화된 초간단 볶음 요리입니다.',
    difficulty: '초급 (10분)',
    calories: '210 kcal',
    allergens: ['대두(콩)'],
    required: ['두부', '양파', '식용유', '간장'],
    steps: [
      '두부는 키친타월로 물기를 제거하고 한입 크기로 썹니다.',
      '팬에 식용유를 두르고 두부를 노릇하게 굽습니다.',
      '양파를 채 썰어 함께 볶다가 간장 1작은술로 간을 합니다.',
      '접시에 담고 깨를 뿌리면 완성!'
    ],
    cookingTips: '두부의 물기를 충분히 빼야 노릇하게 잘 구워집니다.'
  }
];

const PRICE_TABLE = { '부침가루': '2,400원', '식용유': '4,500원', '돼지고기 목살': '8,900원', '고추장': '3,000원', '두부': '1,500원', '간장': '3,200원' };

function simulateReasoningAgent(parsed, fridge, pref = {}) {
  // Check urgent items (expiring within 2 days)
  const urgentItems = fridge.filter(f => {
    const diff = (new Date(f.expiry_date) - new Date()) / (1000 * 60 * 60 * 24);
    return diff <= 2;
  });

  const urgentNames = urgentItems.map(i => i.name);
  const allergies = pref.allergies || [];

  // Exclude recipes that conflict with the selected allergies (safety guardrail)
  const candidates = RECIPE_CATALOG
    .filter(r => !r.allergens.some(a => allergies.includes(a)))
    .map(({ id, title, urgentTarget, matchScore, reason, difficulty, calories }) => ({
      id, title, urgentTarget, matchScore, reason, difficulty, calories, isSafe: true
    }));

  const excludedCount = RECIPE_CATALOG.length - candidates.length;

  return {
    urgentItemsIdentified: urgentNames,
    safetyGuardrailPassed: true,
    excludedIngredients: allergies,
    excludedRecipeCount: excludedCount,
    candidates,
    selectedRecipe: null,
    chefThought: candidates.length > 1
      ? `유통기한이 임박한 [${urgentNames.join(', ')}]을(를) 우선 소진할 수 있는 메뉴 ${candidates.length}가지를 찾았습니다. 아래에서 하나를 선택하면 조리 순서와 장보기 목록을 보여드립니다.`
      : `유통기한이 임박한 [${urgentNames.join(', ')}] 기준으로 추천 가능한 메뉴가 ${candidates.length}가지 있습니다.`
  };
}

function simulateActionAgent(recipe, fridge) {
  const currentItemNames = fridge.map(i => i.name);

  // Missing ingredients required for the selected dish
  const missing = recipe.required.filter(item => !currentItemNames.some(c => c.includes(item)));

  const shoppingList = missing.map(name => ({
    name,
    estPrice: PRICE_TABLE[name] || '1,500원',
    coupangUrl: `https://www.coupang.com/np/search?component=&q=${encodeURIComponent(name)}`,
    marketKurlyUrl: `https://www.kurly.com/search?sword=${encodeURIComponent(name)}`
  }));

  return {
    recipeId: recipe.id,
    recipeSteps: recipe.steps,
    cookingTips: recipe.cookingTips,
    missingIngredients: missing,
    shoppingList,
    affiliateSummary: '부족한 재료를 원클릭으로 쿠팡 또는 마켓컬리 장바구니에 담아 바로 주문할 수 있습니다.'
  };
}


module.exports = app;

