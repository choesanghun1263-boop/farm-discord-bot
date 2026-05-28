# Farm Discord Bot

Discord slash command로 Minecraft 닉네임을 허용/차단하고, Fabric 클라이언트 모드가 HTTP API로 허용 여부를 조회할 수 있는 Node.js 앱입니다.

## 요구 사항

- Node.js 20+
- Discord Bot 토큰
- Discord 서버 관리자 권한 또는 명령어 등록 권한

## 설치

프로젝트 폴더에서 의존성을 설치합니다.

```bash
npm install
```

처음 서버에 올리는 경우 예시는 다음과 같습니다.

```bash
git clone <your-repository-url>
cd FarmDiscordBot
npm install
```

이 프로젝트는 Node.js 20 이상을 사용합니다. 버전은 다음 명령어로 확인할 수 있습니다.

```bash
node -v
```

Windows PowerShell에서 `.env.example`을 복사하려면 다음 명령어를 사용할 수 있습니다.

```powershell
Copy-Item .env.example .env
```

Linux 또는 macOS에서는 다음 명령어를 사용할 수 있습니다.

```bash
cp .env.example .env
```

## 환경 변수 설정

`.env.example`을 참고해서 `.env` 파일을 만드세요.

```env
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_application_client_id
DISCORD_GUILD_ID=your_discord_server_guild_id
ADMIN_ROLE_ID=your_admin_role_id
API_PORT=3000
API_KEY=replace_with_a_long_random_secret
```

값 설명:

- `DISCORD_TOKEN`: Discord Developer Portal의 Bot Token
- `DISCORD_CLIENT_ID`: Discord Application의 Client ID
- `DISCORD_GUILD_ID`: slash command를 등록할 Discord 서버 ID
- `ADMIN_ROLE_ID`: 명령어 사용을 허용할 Discord 역할 ID
- `API_PORT`: Express API 서버 포트
- `API_KEY`: 모드와 서버가 공유하는 긴 랜덤 비밀키

## Discord Slash Command 등록

`.env` 설정을 완료한 뒤 slash command를 Discord 서버에 등록합니다.

```bash
npm run register-commands
```

등록되는 명령어:

- `/멤버추가 닉네임`
- `/멤버삭제 닉네임`
- `/멤버목록`
- `/멤버확인 닉네임`

모든 명령어는 `ADMIN_ROLE_ID` 역할이 있는 사용자만 실행할 수 있습니다.

## 실행

```bash
npm run start
```

정상 시작 시 API 포트와 Discord 봇 로그인 이름이 로그에 출력됩니다. `API_KEY`는 로그에 출력하지 않습니다.

전체 설치 및 실행 순서는 다음과 같습니다.

```bash
npm install
cp .env.example .env
# .env 파일을 열어서 실제 값 입력
npm run register-commands
npm run start
```

Windows PowerShell에서는 두 번째 줄을 다음처럼 실행하세요.

```powershell
Copy-Item .env.example .env
```

## API 호출 예시

Health check는 API 키 없이 접근할 수 있습니다.

```bash
curl http://localhost:3000/api/health
```

플레이어 허용 여부 조회:

```bash
curl -H "X-Api-Key: replace_with_a_long_random_secret" "http://localhost:3000/api/check?player=PlayerName"
```

허용된 경우:

```json
{
  "ok": true,
  "allowed": true,
  "minecraftName": "PlayerName"
}
```

차단되었거나 없는 경우:

```json
{
  "ok": true,
  "allowed": false,
  "minecraftName": "PlayerName"
}
```

## Fabric 모드 설정 예시

```properties
authApiUrl=http://your-server.example.com:3000/api/check
authApiKey=replace_with_a_long_random_secret
```

모드에서는 요청 시 다음처럼 헤더와 쿼리 파라미터를 보내면 됩니다.

```http
GET /api/check?player=PlayerName
X-Api-Key: replace_with_a_long_random_secret
```

## 저장소

멤버 데이터는 `data/members.json`에 저장됩니다. lookup key는 lowercase이며, Minecraft 닉네임 원본 대소문자는 `minecraftName`에 보존됩니다.

JSON 파일이 없으면 자동 생성됩니다. JSON이 깨져 있으면 기존 파일을 `.bak-타임스탬프` 파일로 백업한 뒤 빈 저장소를 생성합니다. add/remove 작업은 임시 파일에 먼저 쓴 뒤 rename하는 방식으로 저장합니다.

## 보안 주의사항

- `.env` 파일을 Git에 커밋하지 마세요.
- `API_KEY`는 길고 예측 불가능한 값으로 설정하세요.
- API 서버를 외부에 공개한다면 HTTPS 또는 리버스 프록시를 사용하세요.
- Discord 봇 토큰이 유출되면 즉시 Discord Developer Portal에서 재발급하세요.
- `ADMIN_ROLE_ID` 역할은 신뢰할 수 있는 관리자에게만 부여하세요.
