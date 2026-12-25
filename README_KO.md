<img src="assets/discord-drive.webp" alt="Discord Drive" width="600">

# Discord Drive

[English README](README.md)

Discord 메시지 첨부파일을 저장소로 사용하는 개인용 셀프 호스팅 클라우드 드라이브입니다.

## 소개

Discord Drive는 Node.js, Express, SQLite, discord.js로 만든 웹 기반 파일 관리자입니다. 설정된 사용자마다 파일 저장용 Discord 텍스트 채널을 사용합니다. 파일 메타데이터와 폴더 정보는 로컬 SQLite 데이터베이스에 저장하고, 실제 파일 데이터는 Discord 메시지 첨부파일로 업로드합니다.

## 주요 기능

- 사용자별 저장 채널을 사용하는 다중 사용자 로그인
- 파일 및 폴더 관리
- 청크 단위 업로드 세션
- 파일 다운로드 및 지원 형식 미리보기
- 폴더 ZIP 다운로드
- 파일 및 폴더 이름 변경과 이동
- 최근 수정 파일 및 정렬 기능
- 휴지통, 복원 및 영구 삭제
- SHA-256 파일 해시 및 저장 무결성 검사
- 관리자의 무결성 검사 및 누락 파일 정리 기능
- 서명된 쿠키를 사용하는 세션 기반 로그인
- 로그인 시도 횟수 제한 및 요청 보안 헤더
- 반응형 인터페이스

## Requirements (요구 사항)

- Node.js 20 이상
- npm
- Discord 봇 및 텍스트 채널이 있는 Discord 서버

## 설치 방법

1. 저장소를 복제하거나 프로젝트를 다운로드합니다.

   ```bash
   git clone <repository-url>
   cd discord-drive
   ```

2. 필요한 패키지를 설치합니다.

   ```bash
   npm install
   ```

3. 환경 변수 파일을 생성합니다.

   ```bash
   cp .env.example .env
   ```

4. `.env` 파일에 Discord 봇 토큰, 사용자 계정, 채널 ID, 세션 비밀키를 설정합니다. 자세한 내용은 [환경 변수](#환경-변수)를 참고하세요.

5. 서버를 실행합니다.

   ```bash
   npm start
   ```

6. 브라우저에서 `http://127.0.0.1:5000`에 접속합니다. 설정한 호스트와 포트를 사용하는 경우 해당 주소로 접속하세요.

## SETUP

### 1. Discord 준비

- Discord Developer Portal에서 애플리케이션과 봇을 생성합니다.
- 봇을 본인의 Discord 서버에 초대합니다.
- 설정할 사용자마다 텍스트 채널을 하나씩 생성합니다.
- 봇에 채널 보기, 메시지 보내기, 메시지 기록 보기, 파일 첨부 권한을 부여합니다.
- 봇 토큰과 각 채널 ID를 확인합니다.

### 2. 애플리케이션 설정

- `.env.example` 파일을 복사해 `.env` 파일을 만듭니다.
- `DISCORD_BOT_TOKEN`에 봇 토큰을 입력합니다.
- 최소 하나의 `USER_1_USERNAME`, `USER_1_PASSWORD`, `USER_1_CHANNEL_ID` 설정을 완성합니다.
- 관리자 권한을 부여할 아이디를 `ADMIN_USERS`에 입력합니다.
- 32자 이상의 무작위 문자열로 `SESSION_SECRET`을 변경합니다.
- 호스트, 포트, 업로드 제한 및 선택적 HTTPS 설정을 확인합니다.

### 3. 패키지 설치 및 실행

```bash
npm install
npm start
```

브라우저에서 설정한 주소로 접속합니다. SQLite 데이터베이스와 테이블은 애플리케이션 시작 시 초기화됩니다.

로컬 개발 환경에서는 `npm run dev`를 사용할 수 있습니다.

## Discord 설정

1. Discord Developer Portal에서 애플리케이션과 봇을 생성합니다.
2. 봇을 Discord 서버에 초대합니다.
3. 설정할 사용자마다 저장용 텍스트 채널을 생성합니다.
4. 봇 토큰을 `DISCORD_BOT_TOKEN`에 입력합니다.
5. 각 저장 채널 ID를 해당 사용자의 `USER_n_CHANNEL_ID` 변수에 입력합니다.
6. 봇에 채널 보기, 메시지 보내기, 메시지 기록 보기, 파일 첨부 권한을 부여합니다.

봇은 Discord의 `Guilds` 인텐트를 사용하며 Discord API를 통해 설정된 채널에 접근합니다.

## 환경 변수

| 변수 | 설명 |
| --- | --- |
| `DISCORD_BOT_TOKEN` | Discord 봇 토큰 |
| `USER_1_USERNAME` | 첫 번째 계정 아이디 |
| `USER_1_PASSWORD` | 첫 번째 계정 비밀번호 (5자 이상) |
| `USER_1_CHANNEL_ID` | 첫 번째 계정의 저장용 텍스트 채널 ID |
| `USER_2_USERNAME`, `USER_2_PASSWORD`, `USER_2_CHANNEL_ID` | 선택 추가 계정 설정. 이후 `USER_3_*` 등으로 확장 |
| `ADMIN_USERS` | 쉼표로 구분한 관리자 아이디 목록 |
| `SESSION_SECRET` | 쿠키 세션 서명 비밀키 (32자 이상) |
| `HOST` | 서버 바인딩 주소. 기본값 `127.0.0.1` |
| `PORT` | 포트. 기본값 `5000` |
| `COOKIE_SECURE` | HTTPS 쿠키 사용 시 `1`로 설정 |
| `DATABASE_PATH` | SQLite 데이터베이스 경로. 기본값 `data/discord_drive.db` |
| `MAX_UPLOAD_BYTES` | 최대 업로드 크기(바이트). 기본값 1 GiB |
| `UPLOAD_CHUNK_BYTES` | 업로드 청크 크기(바이트) |
| `DISCORD_MAX_ATTACHMENT_BYTES` | Discord 첨부파일 분할 크기(바이트) |
| `LOGIN_WINDOW_SECONDS` | 로그인 시도 제한 시간 구간 |
| `LOGIN_MAX_ATTEMPTS` | 제한 시간 내 최대 로그인 시도 횟수 |
| `SSL_ENABLED` | 직접 HTTPS를 활성화하려면 `1`로 설정 |
| `SSL_CERT_FILE` | TLS 인증서 파일 경로 |
| `SSL_KEY_FILE` | TLS 개인 키 파일 경로 |

최소 하나의 `USER_1_*` 계정 설정이 필요합니다. 소유자 ID가 없는 기존 데이터에는 처음 설정한 계정이 소유자로 사용됩니다. 관리자 권한은 `ADMIN_USERS`에 지정한 아이디로 제어합니다.

## 실행 명령어

| 명령어 | 설명 |
| --- | --- |
| `npm start` | 서버 실행 |
| `npm run dev` | Node.js 파일 변경 감지 모드로 실행 |

## 프로젝트 구조

```text
.
├── .env.example                         # 환경 변수 설정 예시
├── package.json                         # 프로젝트 정보, 의존성 및 실행 스크립트
├── server.js                            # HTTP/HTTPS 서버 시작 및 종료 처리
├── backend/
│   ├── app.js                            # Express 앱 구성 및 모듈 등록
│   ├── config/
│   │   └── index.js                      # 환경 변수 및 사용자 설정 로더
│   ├── database/
│   │   └── index.js                      # SQLite 연결, 스키마, 마이그레이션 및 트리거
│   ├── middleware/
│   │   ├── auth.js                       # 인증, 소유권 및 관리자 권한 검사
│   │   └── requestSecurity.js            # 보안 헤더 및 요청 검증
│   ├── routes/
│   │   ├── admin.routes.js               # 무결성 검사 및 관리자 API
│   │   ├── auth.routes.js                # 로그인, 로그아웃 및 인증 페이지
│   │   ├── download.routes.js            # 폴더 ZIP 다운로드 및 파일 미리보기
│   │   ├── files.routes.js               # 파일·폴더 CRUD, 휴지통 및 다운로드
│   │   └── uploads.routes.js             # 청크 업로드 세션 API
│   └── services/
│       └── discordStorage.js             # Discord 봇 연결 및 첨부파일 저장 처리
├── data/
│   └── .gitkeep                          # Git에서 데이터 디렉터리 유지
└── frontend/
    ├── static/
    │   ├── css/
    │   │   ├── login.css                 # 로그인 화면 스타일
    │   │   ├── responsive.css            # 반응형 레이아웃 스타일
    │   │   └── style.css                 # 드라이브 메인 화면 스타일
    │   └── js/
    │       └── app.js                    # 드라이브 UI, API 호출, 업로드 및 미리보기
    └── templates/
        ├── index.html                    # 파일 관리자 메인 페이지
        └── login.html                    # 로그인 페이지
```

## Usage (사용 방법)

1. 애플리케이션 주소에 접속한 뒤 `.env`에 설정한 아이디와 비밀번호로 로그인합니다.
2. **새 폴더**를 눌러 폴더를 만들고 파일 목록에서 폴더 안으로 이동할 수 있습니다.
3. **업로드**로 파일을 선택하거나 **폴더 업로드**로 디렉터리를 선택합니다. 업로드 영역에 파일이나 폴더를 드래그 앤 드롭해도 됩니다.
4. 검색창에서 파일을 찾고 정렬 메뉴에서 이름순 또는 수정 날짜순 등으로 정렬합니다.
5. 파일 작업 메뉴를 사용해 다운로드, 지원 파일 미리보기, 상세 정보 확인, 이름 변경, 이동, 휴지통 이동을 할 수 있습니다.
6. **최근 파일**에서 최근 수정된 파일을 확인합니다.
7. **휴지통**에서 삭제한 파일을 복원하거나 데이터베이스 기록을 영구 삭제할 수 있습니다.
8. **파일 무결성 검사**로 저장된 파일 참조와 내용을 확인합니다. 관리자에게는 필요한 경우 관리자 전용 정리 기능이 제공됩니다.
9. 사용을 마치면 **로그아웃**을 선택합니다.

각 계정은 본인 소유의 파일과 폴더만 확인하고 관리할 수 있습니다. Discord 첨부파일을 다시 가져오는 데 필요한 참조 정보가 SQLite 데이터베이스에 저장되므로 데이터베이스를 반드시 백업하세요.

## 데이터 및 저장 방식

- `data/discord_drive.db`에는 파일 메타데이터, 폴더, 업로드 세션 및 업로드 조각 정보가 저장됩니다.
- 실제 파일은 사용자별로 설정한 Discord 채널의 메시지 첨부파일로 저장됩니다.
- 큰 파일은 첨부파일 크기에 맞게 분할됩니다. 파일을 다시 가져오는 데 필요한 Discord 메시지 참조 정보는 데이터베이스에 기록됩니다.
- 파일 무결성 확인을 위해 SHA-256 해시가 기록됩니다.
- 파일을 삭제하면 휴지통으로 이동합니다. 휴지통에서 영구 삭제하면 데이터베이스 레코드가 삭제됩니다. 이는 Discord 메시지 자체를 정리하는 기능을 의미하지 않습니다.

## 보안 참고 사항

- `.env` 파일을 Git에 올리거나 봇 토큰, 계정 비밀번호, 세션 비밀키를 공유하지 마세요.
- 32자 이상의 무작위 `SESSION_SECRET`을 사용하세요.
- 실제 서비스 환경에서는 HTTPS를 사용하세요. 리버스 프록시에서 TLS를 처리한다면 `COOKIE_SECURE=1`로 설정하고 프록시를 안전하게 구성하세요.
- Discord 저장 채널 접근을 제한하고 봇에는 필요한 권한만 부여하세요.
- Discord에서 파일을 다시 가져오는 데 필요한 참조 정보가 SQLite 데이터베이스에 있으므로 데이터베이스를 백업하세요.
- Discord를 파일 저장소로 사용하므로 서비스 가용성과 업로드 제한은 Discord 정책 및 환경에 영향을 받습니다.

## 라이선스

`package.json`에 명시된 MIT License를 따릅니다.
