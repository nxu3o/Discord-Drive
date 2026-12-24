# Discord Drive - Node.js 구조화 버전

기존 Flask 프로젝트를 Node.js + Express로 이전하고 백엔드를 기능별 모듈로 분리했습니다. 기존 HTML/CSS/브라우저 JS와 SQLite 데이터베이스 구조는 유지합니다.

## 폴더 구조

```text
stock/
├── backend/
│   ├── config/              # 환경설정 및 사용자 계정
│   ├── database/            # SQLite 연결 및 테이블 초기화
│   ├── middleware/          # 인증, CSRF 및 보안 헤더
│   ├── routes/              # 로그인, 파일, 업로드, 관리자, 다운로드 API
│   ├── services/            # Discord 파일 저장/조회 서비스
│   └── app.js               # Express 앱 조립
├── frontend/                # 기존 화면과 정적 파일
├── data/                    # SQLite 데이터베이스
├── server.js                # 실행 진입점
├── package.json
└── .env
```

## 실행

Node.js 20 이상이 필요합니다.

```bash
npm install
cp .env.example .env
nano .env
npm start
```

브라우저에서 `http://서버주소:5000` 접속합니다.

## 환경변수

- `DISCORD_BOT_TOKEN`: Discord 봇 토큰
- `USER_1_USERNAME`, `USER_1_PASSWORD`, `USER_1_CHANNEL_ID`: 사용자 계정과 저장 채널
- `USER_2_*`, `USER_3_*` 등으로 계정 추가
- `ADMIN_USERS`: 관리자 아이디를 쉼표로 구분
- `SESSION_SECRET`: 32자 이상의 임의 비밀 문자열
- `DATABASE_PATH`: SQLite 파일 경로 (기본 `data/discord_drive.db`)
- `DISCORD_MAX_ATTACHMENT_BYTES`: Discord 첨부파일 단위 크기 (기본 8 MiB)

기존 `.env`의 `FLASK_SECRET_KEY`는 `SESSION_SECRET`이 없을 때 호환용으로 사용할 수 있습니다.

## 데이터베이스

기존 `data/discord_drive.db`를 그대로 유지합니다. 첫 실행 시 필요한 컬럼만 보완하며 기존 파일/폴더 데이터는 초기화하지 않습니다.

## 운영 주의

`.env`, Discord 봇 토큰, SSL 개인키는 공개 저장소나 ZIP에 포함하지 마세요. 인터넷에 공개한다면 HTTPS 적용과 DB 정기 백업을 권장합니다.
