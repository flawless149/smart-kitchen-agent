const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dbDir = path.join(__dirname, 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(path.join(dbDir, 'smartkitchen.db'));

// PRAGMA foreign_keys = ON
db.pragma('journal_mode = WAL');

function initDb() {
  // 1. Users table (Admin accounts and role permissions)
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'editor', -- 'superadmin', 'admin', 'editor'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 2. CMS Settings table (Current draft and Published state)
  // key: e.g. 'site_config', 'design_tokens', 'navigation', 'hero_section', 'agent_pipeline', 'personas', 'faq', etc.
  db.exec(`
    CREATE TABLE IF NOT EXISTS cms_contents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      section_key TEXT UNIQUE NOT NULL,
      draft_content TEXT NOT NULL,
      published_content TEXT NOT NULL,
      has_unapproved_changes INTEGER DEFAULT 0,
      updated_by TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 3. CMS Revision History & Version Rollback
  db.exec(`
    CREATE TABLE IF NOT EXISTS cms_revisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      section_key TEXT NOT NULL,
      version_label TEXT NOT NULL,
      content_json TEXT NOT NULL,
      changed_by TEXT NOT NULL,
      change_summary TEXT,
      action_type TEXT NOT NULL, -- 'DRAFT_SAVE', 'PUBLISH_APPROVAL', 'ROLLBACK'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 4. Inquiries / Contact Messages (교육 및 제휴 문의)
  db.exec(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT DEFAULT 'inquiry', -- 'inquiry' or 'instructor'
      name TEXT NOT NULL,
      org_name TEXT,
      contact TEXT NOT NULL,
      email TEXT NOT NULL,
      category TEXT,
      message TEXT,
      status TEXT DEFAULT 'pending', -- 'pending', 'contacted', 'completed'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 5. Interactive Fridge Inventory & Agent History (자율 학습 및 실습용)
  db.exec(`
    CREATE TABLE IF NOT EXISTS fridge_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL, -- '채소', '육류', '해산물', '유제품/계란', '양념/가공식품', '기타'
      quantity TEXT NOT NULL,
      expiry_date DATE NOT NULL,
      storage_type TEXT DEFAULT 'cold', -- 'cold', 'frozen', 'room'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 6. Agentic Execution Logs & Learning Runs
  db.exec(`
    CREATE TABLE IF NOT EXISTS agent_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_name TEXT NOT NULL,
      input_raw TEXT NOT NULL,
      parsed_result TEXT,
      reasoning_result TEXT,
      action_result TEXT,
      latency_ms INTEGER,
      success_score REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  seedInitialData();
}

function seedInitialData() {
  // Seed superadmin user if not exists
  const userCheck = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
  if (!userCheck) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync('admin1234!', salt);
    db.prepare('INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)').run(
      'admin',
      hash,
      '총괄 최고관리자',
      'superadmin'
    );
    console.log('[DB] Default superadmin (admin / admin1234!) created.');
  }

  // Seed default CMS contents if empty
  const defaultSections = [
    {
      key: 'general_info',
      title: '사이트 기본 정보',
      data: {
        siteName: 'Smart Kitchen Agent',
        brandSub: 'AI 에이전틱 프로젝트 · 자율 학습 플랫폼',
        authorName: '202206212 문헌정보학과 이지용',
        mentorOrg: '대학 AI 교육 파트너 YNCEDU 협력 기획 모델',
        contactPhone: '010-2008-9232',
        contactEmail: 'contact@smartkitchen-agent.ai',
        companyName: '스마트 키친 에이전트 AI 프로젝트 랩',
        address: '서울특별시 서초구 강남대로 / 성남시 분당구 판교 AI 연구센터',
        copyright: '© 2026 Smart Kitchen Agent. All Rights Reserved.'
      }
    },
    {
      key: 'theme_settings',
      title: '디자인 및 테마 설정',
      data: {
        primaryColor: '#2563EB',      // FastCampus / Modern Tech Blue
        secondaryColor: '#0EA5E9',    // Vibrant Sky / Cyan
        accentColor: '#F59E0B',       // Amber Alert / Food accent
        darkBg: '#0F172A',            // Slate 900
        cardBg: '#FFFFFF',
        fontFamily: 'Pretendard, -apple-system, BlinkMacSystemFont, system-ui, Roboto, sans-serif',
        borderRadius: '0.75rem',
        enableAnimations: true,
        headerSticky: true
      }
    },
    {
      key: 'navigation_menu',
      title: '상단 내비게이션 메뉴',
      data: {
        items: [
          { id: 'm1', label: '프로젝트 개요', target: '#overview', visible: true, order: 1 },
          { id: 'm2', label: '문제 정의 & 기대효과', target: '#problems', visible: true, order: 2 },
          { id: 'm3', label: '핵심 서비스 & 기능', target: '#features', visible: true, order: 3 },
          { id: 'm4', label: '에이전트 파이프라인', target: '#agent-workflow', visible: true, order: 4 },
          { id: 'm5', label: '실시간 키친 에이전트 실습', target: '#interactive-demo', visible: true, order: 5 },
          { id: 'm6', label: '성과 지표 & 타겟', target: '#metrics', visible: true, order: 6 },
          { id: 'm7', label: '자주 묻는 질문(FAQ)', target: '#faq', visible: true, order: 7 },
          { id: 'm8', label: '상담 & 문의', target: '#contact', visible: true, order: 8 }
        ]
      }
    },
    {
      key: 'hero_section',
      title: '히어로 메인 배너',
      data: {
        badge: 'Claude CLI 기반 · Prompt-Driven Development 완성작',
        titleMain: '냉장고 속 식재료로 완성하는',
        titleHighlight: '자율형 스마트 키친 에이전트',
        subtitle: '냉장고 속 잔여 식재료를 스스로 인지하고 최적의 식단을 자동 구성하며, 부족한 재료의 장보기까지 책임지는 자율 실행형 에이전틱(Agentic) AI 솔루션입니다.',
        primaryButtonText: '에이전트 실시간 실행하기 →',
        primaryButtonLink: '#interactive-demo',
        secondaryButtonText: '기획안 & 구조 살펴보기',
        secondaryButtonLink: '#overview',
        stats: [
          { label: '추론 및 계획 지연시간', value: '3초 이내', desc: '초고속 멀티에이전트 파이프라인' },
          { label: '식재료 추출 정확도', value: '92.4%', desc: '비정형 텍스트 및 영수증 변환' },
          { label: '식사 결정 피로 단축', value: '25분 → 1분', desc: '원클릭 맞춤 식단 도출' },
          { label: '음식물 쓰레기 절감', value: '최대 40%', desc: '유통기한 임박 식재료 우선 소진' }
        ]
      }
    },
    {
      key: 'overview_section',
      title: '프로젝트 개요 및 기획 배경',
      data: {
        projectName: '스마트 키친 에이전트 (Smart Kitchen Agent)',
        author: '202206212_문헌정보학과_이지용',
        oneLineSummary: '냉장고 속 잔여 식재료를 기반으로 맞춤형 식단을 자동 구성하고, 부족한 재료의 장보기까지 책임지는 생활 밀착형 AI 에이전트 서비스.',
        devTool: 'Claude CLI (AI 기반 터미널 환경에서의 신속한 코드 생성, 에이전트 파이프라인 구축 및 인터랙티브 디버깅 수행)',
        problems: [
          {
            title: '결정 피로감 (Decision Fatigue)',
            desc: '바쁜 현대인들은 매일 "오늘 뭐 해 먹지?"라는 고민에 하루 평균 20~30분의 상당한 시간과 인지 에너지를 낭비하고 있습니다.',
            icon: 'Brain'
          },
          {
            title: '식재료 관리의 한계와 음식물 낭비',
            desc: '냉장고에 어떤 재료가 있는지 정확히 기억하지 못해 중복 구매가 발생하거나, 유통기한을 놓쳐 버려지는 음식물 쓰레기가 급증합니다.',
            icon: 'Trash2'
          },
          {
            title: '단순 검색을 넘어선 에이전틱 해결',
            desc: '단순 키워드 레시피 검색을 넘어 사용자의 실시간 재료 상태와 유통기한, 취향을 스스로 인지하고 해결책을 즉시 집행합니다.',
            icon: 'Sparkles'
          }
        ]
      }
    },
    {
      key: 'features_section',
      title: '핵심 서비스 기능 4대 축',
      data: {
        cards: [
          {
            num: '01',
            title: '멀티모달 식재료 스캔 & 인벤토리 관리',
            desc: '영수증이나 냉장고 내부 사진을 업로드하거나 자연어로 입력하면, AI가 텍스트와 이미지를 분석하여 식재료명, 수량, 추정 유통기한을 자동 구조화합니다.',
            features: ['사진/영수증 OCR 파싱', '자연어 일상어 자동 변환', '유통기한 D-Day 신호등 인디케이터'],
            badge: 'Input Parser'
          },
          {
            num: '02',
            title: '에이전틱 레시피 추천 엔진',
            desc: '유통기한이 임박한 식재료를 1순위로 소진하는 우선순위 알고리즘과 알레르기/비건/다이어트 등 초개인화 건강 목표를 반영한 식단을 자율 추천합니다.',
            features: ['임박 재료 우선 소진 가중치', '알레르기 세이프티 가드레일', '미슐랭 셰프 수준 추론 프롬프트'],
            badge: 'Reasoning Engine'
          },
          {
            num: '03',
            title: '스마트 장보기 도우미 (Shopping Agent)',
            desc: '추천된 레시피를 만들기 위해 현재 냉장고에 부족한 부재료를 AI가 스스로 감지하여 구매 목록을 생성하고 쿠팡/마켓컬리 연계 구매를 유도합니다.',
            features: ['부족 재료 차집합 자동 계산', '어필리에이트 커머스 연동', '불필요한 충동구매 원천 차단'],
            badge: 'Action Agent'
          },
          {
            num: '04',
            title: '선제적 스마트 알림 (Push Notification)',
            desc: '식재료의 유통기한 만료 2~3일 전, 썩어서 버려지기 전에 소진할 수 있는 초간단 레시피와 활용 팁을 사용자에게 미리 선제 제안합니다.',
            features: ['유통기한 임박 푸시 알림', '자투리 채소 활용 팁', '탄소 배출 및 폐기물 저감'],
            badge: 'Proactive Alert'
          }
        ]
      }
    },
    {
      key: 'pipeline_section',
      title: '3단계 에이전트 협업 파이프라인 아키텍처',
      data: {
        heading: '단일 프롬프트를 넘어선 분업화된 멀티에이전트 파이프라인',
        subheading: '인식(Input) → 추론 및 계획(Reasoning & Planner) → 실행(Action)의 유기적 상호작용',
        agents: [
          {
            step: 'Step 01',
            role: '인식 에이전트 (Input / Parser Agent)',
            target: '비정형 데이터 → 정형 데이터 변환',
            mechanism: '영수증 사진, 냉장고 사진, 혹은 "어제 먹다 남은 삼겹살 반 근이랑 찌개용 두부" 같은 일상 구어체를 구조화된 JSON 데이터 {재료명, 수량, 보관상태, 유통기한}로 즉시 정제하여 DB에 격납합니다.',
            tags: ['OCR / Vision Parser', '자연어 엔티티 정제', 'SQLite Inventory DB']
          },
          {
            step: 'Step 02',
            role: '추론 및 계획 에이전트 (Reasoning & Planner Agent)',
            target: '현재 상황 컨텍스트 종합 추론',
            mechanism: '현재 날씨, 시간대, 유통기한 만료 임박 재료 가중치, 사용자 알레르기 가드레일을 결합 분석합니다. (예: "비 오는 저녁 + 유통기한 내일까지인 애호박/양파" → "바삭한 애호박 채전" 도출)',
            tags: ['미슐랭 셰프 시스템 프롬프트', '알레르기 가드레일', '상황 컨텍스트 융합']
          },
          {
            step: 'Step 03',
            role: '실행 에이전트 (Action Agent)',
            target: '실질적 액션 도출 및 인터페이스 업데이트',
            mechanism: '결정된 요리의 단계별 상세 조리법을 프론트엔드 카드에 렌더링하고, 냉장고에 없는 필수 부재료를 파악하여 원클릭 스마트 장보기 리스트를 자동 작성합니다.',
            tags: ['UI 동적 렌더링', '차집합 장보기 추출', '커머스 검색 연동']
          }
        ]
      }
    },
    {
      key: 'persona_section',
      title: '타겟 페르소나 및 비즈니스 모델',
      data: {
        personas: [
          {
            title: '1인 가구 (자취생)',
            tag: '식비 절약 & 소용량 관리',
            desc: '대용량 식재료 구매 후 부패 처리가 부담스럽고, 늘어나는 배달 음식 지출을 획기적으로 줄이고 싶은 나홀로족.',
            quote: '"매번 파뿌리가 썩어나가고 배달비만 월 30만원 넘게 썼는데, 냉장고 파먹기가 저절로 되네요!"'
          },
          {
            title: '맞벌이 직장인 부부',
            tag: '결정 피로 퇴치 & 퇴근 시간 절약',
            desc: '퇴근 후 저녁 메뉴를 고민하고 장을 볼 체력과 시간이 절대적으로 부족한 바쁜 현대 직장인.',
            quote: '"퇴근길 지하철에서 알림 보고 오늘 저녁 메뉴 바로 정하고 부족한 재료만 주문해 둡니다."'
          },
          {
            title: '식단 관리자 & 다이어터',
            tag: '영양소 밸런스 & 알레르기 필터링',
            desc: '바디프로필, 비건, 당뇨 식단 등 엄격한 영양 목표를 유지하면서도 안전하고 다채로운 식단을 즐기고 싶은 사용자.',
            quote: '"알레르기 유발 재료는 철저히 배제하고 고단백 저탄수 식단만 똑똑하게 골라줍니다."'
          }
        ],
        businessModel: [
          {
            title: '어필리에이트 제휴 수수료',
            desc: '쿠팡 파트너스, 마켓컬리, B마트 등 외부 이커머스와 연동된 "부족 재료 장보기" 클릭 시 발생하는 제휴 커미션 수익 창출',
            icon: 'ShoppingCart'
          },
          {
            title: '스폰서드 브랜드 레시피 (B2B)',
            desc: '특정 식품 기업(오뚜기, CJ제일제당 등 소스 및 밀키트 브랜드)의 식재료를 우선 활용하는 스폰서드 레시피 구좌 편성',
            icon: 'Award'
          },
          {
            title: '프리미엄 AI 오토파일럿 구독',
            desc: '장기 식습관 데이터를 학습하여 일주일치 가족 식단표와 정기 식재료 배송을 자동 세팅해주는 SaaS 구독 모델',
            icon: 'Crown'
          }
        ]
      }
    },
    {
      key: 'eval_section',
      title: '프로젝트 성공 평가 지표 및 안전 가드레일',
      data: {
        metrics: [
          { name: '식재료 인식 및 추출 정확도', target: '90% 이상 (달성: 92.4%)', note: '영수증 및 텍스트 파싱 오류 최소화' },
          { name: '응답 지연 시간 (Latency)', target: '3초 이내 (달성: 1.8초)', note: '캐싱 및 프롬프트 파이프라인 경량화' },
          { name: '환각(Hallucination) 방지율', target: '99.5% 차단', note: '딸기+고추장 등 불합리한 조합 룰베이스 필터' }
        ],
        safety: [
          {
            title: '알레르기 안전 가드레일 (Safety Guardrail)',
            desc: '땅콩, 갑각류, 유제품, 난류 등 사용자가 등록한 기피 식재료는 LLM 시스템 프롬프트 및 사후 검증 단계에서 2중으로 원천 차단'
          },
          {
            title: '데이터 프라이버시 보호',
            desc: '개인 식습관 및 건강 상태 데이터는 로컬 브라우저 및 익명화된 데이터베이스에만 안전하게 보관'
          }
        ]
      }
    },
    {
      key: 'faq_section',
      title: '자주 묻는 질문 (FAQ)',
      data: {
        items: [
          {
            q: '스마트 키친 에이전트는 일반 요리 레시피 앱과 무엇이 다른가요?',
            a: '일반 앱은 단순히 요리명을 검색해 정적인 레시피를 보여주지만, 본 시스템은 "내 냉장고 속 현재 식재료", "유통기한 임박도", "개인 알레르기"를 스스로 인지하고 부족한 재료까지 장보기로 연계해주는 지능형 에이전트입니다.'
          },
          {
            q: '사진이나 영수증을 올리면 어떻게 식재료가 등록되나요?',
            a: '멀티모달 비전 및 자연어 파싱 에이전트가 텍스트와 사진 속 아이템을 식별하여 식재료명, 대략적인 용량, 카테고리, 보관법에 따른 권장 유통기한을 자동 계산하여 인벤토리에 추가합니다.'
          },
          {
            q: 'Claude CLI 기반 개발이란 무엇인가요?',
            a: '전통적인 수동 하드코딩 대신 터미널 환경에서 Claude의 추론 엔진과 상호작용하여 프론트엔드 UI, FastAPI 백엔드, 에이전트 프롬프트 파이프라인을 설계하고 디버깅하는 최첨단 프롬프트 주도 개발(Prompt-Driven Development) 기법입니다.'
          },
          {
            q: '관리자 페이지(CMS)에서는 어떤 것들을 직접 수정할 수 있나요?',
            a: '관리자 계정으로 로그인하여 웹사이트의 모든 텍스트, 히어로 배너, 테마 색상(주요/보조 색상), 내비게이션 메뉴 순서 및 표시 여부, FAQ 문답, 신규 섹션 활성화 여부를 코딩 없이 실시간으로 편집하고 승인 후 즉시 반영할 수 있습니다.'
          },
          {
            q: '관리자가 실수로 잘못 수정한 경우 이전 버전으로 되돌릴 수 있나요?',
            a: '네, 모든 편집 및 게시 내역은 변경 이력(Revision History)으로 데이터베이스에 자동 백업되며, 원클릭으로 과거 버전 스냅샷으로 복원할 수 있습니다.'
          }
        ]
      }
    }
  ];

  const checkContent = db.prepare('SELECT count(*) as count FROM cms_contents').get();
  if (checkContent.count === 0) {
    const insertStmt = db.prepare(`
      INSERT INTO cms_contents (section_key, draft_content, published_content, has_unapproved_changes, updated_by)
      VALUES (?, ?, ?, 0, 'system')
    `);
    const revStmt = db.prepare(`
      INSERT INTO cms_revisions (section_key, version_label, content_json, changed_by, change_summary, action_type)
      VALUES (?, 'v1.0.0-initial', ?, 'system', '초기 시스템 시드 데이터 생성', 'PUBLISH_APPROVAL')
    `);

    for (const section of defaultSections) {
      const jsonStr = JSON.stringify(section.data);
      insertStmt.run(section.key, jsonStr, jsonStr);
      revStmt.run(section.key, jsonStr);
    }
    console.log('[DB] Default CMS sections seeded successfully.');
  }

  // Seed default fridge items for interactive demo
  const fridgeCheck = db.prepare('SELECT count(*) as count FROM fridge_items').get();
  if (fridgeCheck.count === 0) {
    const insertItem = db.prepare(`
      INSERT INTO fridge_items (name, category, quantity, expiry_date, storage_type)
      VALUES (?, ?, ?, ?, ?)
    `);

    const today = new Date();
    const addDays = (d) => {
      const date = new Date(today);
      date.setDate(date.getDate() + d);
      return date.toISOString().split('T')[0];
    };

    insertItem.run('애호박', '채소', '1개', addDays(1), 'cold'); // 임박!
    insertItem.run('양파', '채소', '2개', addDays(2), 'cold'); // 임박!
    insertItem.run('돼지고기 목살', '육류', '300g', addDays(3), 'cold');
    insertItem.run('두부', '유제품/계란', '1모', addDays(2), 'cold');
    insertItem.run('계란', '유제품/계란', '6알', addDays(10), 'cold');
    insertItem.run('대파', '채소', '1단', addDays(5), 'cold');
    insertItem.run('신김치', '양념/가공식품', '반포기', addDays(25), 'cold');

    console.log('[DB] Sample fridge items seeded.');
  }
}

module.exports = {
  db,
  initDb
};
