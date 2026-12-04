# Smart Kitchen Agent

냉장고 속 식재료를 스스로 인식하고, 유통기한이 임박한 재료를 우선 소진하는 레시피를 추천하며, 부족한 재료는 장보기 링크까지 연결하는 에이전틱 AI 웹 플랫폼입니다. 관리자는 CMS 대시보드에서 홈페이지 문구와 테마를 코딩 없이 편집하고 배포할 수 있습니다.

![Smart Kitchen Agent 메인 화면](docs/screenshots/hero.png)

**배포 주소**: https://smart-kitchen-agent.vercel.app

---

## 주요 기능

### 1. 냉장고 인벤토리 관리
- 재료명, 수량, 유통기한을 입력해 냉장고 목록에 추가하고 삭제할 수 있습니다.
- 유통기한까지 남은 일수를 D-Day 배지로 표시합니다. 2일 이내는 임박(빨강), 4일 이내는 주의(노랑), 그 외는 여유(초록)로 구분합니다.

### 2. 3단계 에이전트 파이프라인
자연어 입력 또는 인벤토리 기반으로 아래 세 단계를 순차 실행합니다.

| 단계 | 에이전트 | 역할 |
|------|----------|------|
| Step 1 | 인식(Input / Parser) 에이전트 | 일상어나 영수증 텍스트에서 재료명, 수량, 권장 소비기한을 구조화합니다. |
| Step 2 | 추론 및 계획(Reasoning & Planner) 에이전트 | 임박 재료 가중치와 알레르기 가드레일을 적용해 레시피를 선택합니다. |
| Step 3 | 실행(Action) 에이전트 | 조리 순서를 제시하고, 냉장고에 없는 부재료를 차집합으로 계산해 쿠팡/마켓컬리 검색 링크를 만듭니다. |

예시 입력: `어제 사온 삼겹살 400g이랑 된장, 양파 남았는데 오늘 저녁 뭐 해먹지?`

### 3. 알레르기 안전 가드레일
밀가루, 갑각류, 땅콩/견과류, 유제품, 대두 중 기피 재료를 선택하면 추천 결과에 반영됩니다.

### 4. 관리자 CMS
우측 하단 톱니바퀴 버튼 또는 상단 **CMS 관리자** 버튼으로 열 수 있습니다.
- **콘텐츠 및 테마 편집**: 히어로 문구, 브랜드 색상, 기관/연락처 정보를 수정합니다.
- **임시저장(Draft)과 실서버 배포(Publish)**: 임시저장은 방문자 화면에 반영되지 않고, 배포 시점에만 공개 화면이 바뀝니다.
- **리비전 이력과 롤백**: 배포 내역이 자동으로 기록되며, 원클릭으로 이전 버전을 복원할 수 있습니다.
- **이미지 업로드**: 업로드한 이미지는 Vercel Blob에 저장되어 공개 URL로 제공됩니다.
- **상담 문의함**: 홈페이지 문의 폼으로 접수된 내역을 확인합니다.
- **DB 백업**: 전체 데이터를 JSON 파일로 내려받습니다.

### 5. 홈페이지 섹션 구성
히어로, 프로젝트 개요, 핵심 기능 4가지, 에이전트 파이프라인, 실시간 시뮬레이션, 타겟 페르소나와 비즈니스 모델, 평가 지표, FAQ와 문의 폼으로 구성되어 있습니다. 대부분의 문구는 CMS에서 바꿀 수 있습니다.

---

## 기술 스택

| 영역 | 사용 기술 |
|------|-----------|
| 프론트엔드 | React 19, TypeScript, Vite 8, Tailwind CSS v4, lucide-react |
| 백엔드 | Node.js, Express 5 (Vercel 서버리스 함수) |
| 데이터베이스 | PostgreSQL (Neon, Vercel Marketplace 연동) |
| 파일 저장소 | Vercel Blob |
| 인증 | JWT(24시간 만료), bcryptjs 비밀번호 해시 |
| 업로드 | multer (메모리 저장 후 Vercel Blob으로 전송) |
| 배포 | Vercel (프론트엔드 정적 파일 + `/api` 서버리스 함수) |

---

## 프로젝트 구조

```
SmartKitchenAgent_Project/
├── api/
│   └── index.js            # Vercel 서버리스 진입점 (server/index.js 재노출)
├── client/                 # React + Vite 프론트엔드
│   ├── src/
│   │   ├── components/     # 화면 섹션 및 관리자 대시보드
│   │   ├── App.tsx         # CMS 데이터 로딩 및 섹션 조립
│   │   └── types.ts        # CMS 데이터 타입 정의
│   └── vite.config.ts      # 개발 서버 포트 3000, /api 프록시(5000)
├── server/
│   ├── index.js            # Express REST API (인증, CMS, 냉장고, 파이프라인, 문의, 업로드)
│   └── db.js               # Postgres 연결, 스키마 생성, 초기 시드 데이터
├── docs/screenshots/       # README용 화면 캡처
├── vercel.json             # Vercel 빌드 설정과 라우팅 규칙
├── install-all.bat         # 서버/클라이언트 의존성 일괄 설치 (Windows)
├── start-server.bat        # 백엔드 실행 (Windows)
└── start-client.bat        # 프론트엔드 실행 (Windows)
```

---

## 시작하기

### 사전 준비
- [Node.js](https://nodejs.org/) v18 이상
- PostgreSQL 데이터베이스 (Neon 무료 플랜 권장)
- Vercel 계정 (배포 시에만 필요)

### 1. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 만들고 DB 접속 주소를 적습니다. Vercel에 배포했다면 Vercel CLI(`vercel env pull`)로 내려받을 수 있습니다.

```
DATABASE_URL=postgresql://사용자:비밀번호@호스트/데이터베이스?sslmode=require
```

`.env.local`은 `.gitignore`에 포함되어 있어 Git에 올라가지 않습니다.

### 2. 의존성 설치

```powershell
# 백엔드
cd server
npm install
cd ..

# 프론트엔드
cd client
npm install
cd ..
```

Windows에서는 `install-all.bat`을 실행해도 됩니다.

### 3. 서버와 클라이언트 실행
터미널을 두 개 열고 각각 실행합니다.

```powershell
# 터미널 1: 백엔드 (http://localhost:5000)
npm run server

# 터미널 2: 프론트엔드 (http://localhost:3000)
npm run client
```

브라우저에서 `http://localhost:3000`에 접속합니다. 서버가 처음 실행될 때 테이블과 샘플 데이터가 자동으로 만들어집니다.

### 4. 빌드 확인

```powershell
npm run build
```

TypeScript 검사와 Vite 프로덕션 빌드를 수행하며, 결과물은 `client/dist/`에 생성됩니다.

### 5. Vercel 배포
1. GitHub 저장소를 Vercel 프로젝트에 연결합니다.
2. Marketplace에서 Neon(Postgres)과 Vercel Blob 스토어를 프로젝트에 연결합니다. 두 연동이 환경 변수(`DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`)를 자동으로 설정합니다.
3. `vercel --prod` 또는 GitHub 푸시로 배포합니다.

---

## 관리자 계정

| 항목 | 값 |
|------|-----|
| 아이디 | `admin` |
| 비밀번호 | `admin1234!` |

처음 서버를 실행하면 위 계정과 샘플 데이터(CMS 콘텐츠 10개 섹션, 냉장고 재료 7개)가 자동으로 생성됩니다. 과제 채점을 위해 공개된 계정이며, 실제 운영 시에는 비밀번호를 변경해야 합니다.

---

## API 요약

| 메서드 | 경로 | 설명 | 인증 |
|--------|------|------|------|
| POST | `/api/auth/login` | 관리자 로그인 | 불필요 |
| GET | `/api/public/content` | 배포된 홈페이지 콘텐츠 | 불필요 |
| POST | `/api/public/inquiry` | 문의 접수 | 불필요 |
| GET | `/api/agent/fridge` | 냉장고 목록 | 불필요 |
| POST | `/api/agent/fridge` | 재료 추가 | 불필요 |
| DELETE | `/api/agent/fridge/:id` | 재료 삭제 | 불필요 |
| POST | `/api/agent/run-pipeline` | 3단계 에이전트 실행 | 불필요 |
| GET | `/api/admin/content` | 임시저장 포함 전체 콘텐츠 | 필요 |
| POST | `/api/admin/content/draft` | 임시저장 | 필요 |
| POST | `/api/admin/content/publish` | 배포 | 관리자 이상 |
| POST | `/api/admin/content/rollback` | 버전 롤백 | 관리자 이상 |
| GET | `/api/admin/revisions` | 리비전 이력 | 필요 |
| POST | `/api/admin/upload` | 이미지 업로드 (Vercel Blob) | 필요 |
| GET | `/api/admin/inquiries` | 문의 목록 | 필요 |
| GET | `/api/admin/backup/export` | DB 백업 다운로드 | 관리자 이상 |

---

## 참고 사항
- 에이전트 추론과 레시피는 현재 규칙 기반 시뮬레이션입니다. 실제 LLM 호출은 포함되어 있지 않습니다.
- 장보기 링크는 쿠팡과 마켓컬리 검색 페이지로 연결되며, 제휴 링크 코드는 들어 있지 않습니다.
- 데이터는 Neon Postgres에 저장됩니다. 로컬 SQLite 파일은 더 이상 사용하지 않습니다.

## 라이선스
이 프로젝트는 대학교 AI 수업 과제로 작성된 학습용 데모입니다.
