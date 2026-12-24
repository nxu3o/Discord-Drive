# Discord Drive

[한국어](#한국어) | [English](#english)

## 한국어

Discord 채널의 첨부파일을 저장소로 활용하는 자체 호스팅 파일 관리자입니다. 파일 메타데이터와 폴더 정보는 SQLite에 저장하고, 파일 데이터는 Discord 봇을 통해 업로드·다운로드합니다.

> **주의:** Discord는 전용 파일 저장 서비스가 아닙니다. Discord의 이용약관·API 제한·첨부파일 정책을 준수하고, 중요한 데이터는 별도 백업하세요.

### 주요 기능
- 다중 사용자 로그인 및 관리자 계정 설정
- 폴더 생성·탐색 및 파일 관리
- Discord 첨부파일 업로드·다운로드
- 대용량 파일 분할 업로드 및 이어받기
- 파일 검색, 휴지통 및 복구
- 이미지·PDF·텍스트 등 브라우저 지원 형식 미리보기
- SQLite 기반 메타데이터 저장

### 요구 사항
- Node.js 20 이상
- npm
- Discord 봇과 봇이 접근할 수 있는 텍스트 채널

### 설치
```bash
git clone <YOUR_REPOSITORY_URL>
cd discord-drive
npm install
cp .env.example .env
```

`.env`를 열고 다음 항목을 설정하세요.

| 변수 | 설명 |
|---|---|
| `DISCORD_BOT_TOKEN` | Discord 봇 토큰 |
| `USER_1_USERNAME` | 첫 번째 사용자 아이디 |
| `USER_1_PASSWORD` | 첫 번째 사용자 비밀번호 (5자 이상) |
| `USER_1_CHANNEL_ID` | 해당 사용자의 Discord 저장 채널 ID |
| `ADMIN_USERS` | 관리자 아이디 목록 (쉼표 구분) |
| `SESSION_SECRET` | 32자 이상의 무작위 세션 비밀값 |
| `PORT` | 웹 서버 포트 (기본 5000) |
| `DATABASE_PATH` | SQLite 파일 경로 |

사용자를 추가하려면 `USER_2_USERNAME`, `USER_2_PASSWORD`, `USER_2_CHANNEL_ID`처럼 번호를 늘려 설정하세요. 각 사용자의 Discord 봇은 지정한 채널에서 채널 보기, 메시지 보내기, 파일 첨부 권한이 있어야 합니다.

세션 비밀값은 안전한 난수로 생성하세요. 예: `openssl rand -hex 32`

### 실행
```bash
npm start
```
개발 모드:
```bash
npm run dev
```
기본 주소는 `http://127.0.0.1:5000`입니다.

### 배포 및 보안
- `.env`, 봇 토큰, 비밀번호, 개인키, 실제 데이터베이스를 Git에 커밋하지 마세요.
- 인터넷에 공개할 때는 HTTPS를 적용하고 `COOKIE_SECURE=1`로 설정하세요.
- 운영 환경에서는 Nginx 또는 Caddy 같은 리버스 프록시를 사용하는 것을 권장합니다.
- SQLite 데이터베이스를 정기적으로 백업하고 복원도 테스트하세요.
- 현재 로그인 시도 제한은 프로세스 메모리 기반입니다. 여러 워커를 사용하는 배포에서는 Redis 등 공유 저장소 기반 제한으로 교체해야 합니다.
- 기본 세션 저장소는 Express 메모리 저장소입니다. 운영 환경에서는 Redis 또는 영속 세션 저장소로 교체하세요.
- Discord 봇 토큰이 유출되면 Discord Developer Portal에서 즉시 재발급하세요.

### 프로젝트 구조
```text
.
├── backend/
│   ├── config/
│   ├── database/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   └── app.js
├── frontend/
│   ├── static/
│   └── templates/
├── data/
├── .env.example
├── package.json
└── server.js
```

### 라이선스
MIT License. 자세한 내용은 [LICENSE](LICENSE)를 확인하세요.

### 기여
버그 제보와 개선 제안은 GitHub Issues 및 Pull Requests로 환영합니다. 자세한 내용은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요.

## English

A self-hosted file manager that uses Discord channel attachments for file storage. Metadata and folder information are stored in SQLite, while a Discord bot handles file uploads and downloads.

**Important:** Discord is not a dedicated file-storage service. Follow Discord's Terms and API limits, and keep independent backups of important data.

### Features
- Multi-user login and administrator configuration
- Folder and file management
- Discord attachment uploads and downloads
- Chunked uploads with resumable sessions
- Search, trash, and restore
- Browser-based previews for supported image, PDF, and text formats
- SQLite metadata storage

### Requirements
- Node.js 20+
- npm
- A Discord bot and text channels accessible to that bot

### Quick start
```bash
git clone <YOUR_REPOSITORY_URL>
cd discord-drive
npm install
cp .env.example .env
```
Configure `.env` with your Discord bot token, user credentials, channel IDs, and a random `SESSION_SECRET` of at least 32 characters. Add more users with `USER_2_*`, `USER_3_*`, and so on.

```bash
npm start
```
Open `http://127.0.0.1:5000`.

See the Korean documentation above for deployment and security notes. This project is licensed under the MIT License.
