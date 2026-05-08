# YouTube Insight Project

구독 중인 유튜브(채널/최신 영상)를 수집하고 **Claude로 요약**, (자막이 없으면) **Whisper로 전사 후 요약**까지 확장 가능한 Next.js 웹앱입니다.

## 실행 방법
```bash
npm install
npm run dev
```

## 접속 주소
http://localhost:3000

## 환경변수(.env)
로컬은 `.env`에 아래 값을 설정하세요.

- **NEXTAUTH_URL**: `http://localhost:3000`
- **NEXTAUTH_SECRET**: 임의의 긴 문자열(예: `openssl rand -base64 32`)
- **GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET**: Google OAuth (YouTube readonly scope 포함)
- **ANTHROPIC_API_KEY**: Claude 요약용
- **OPENAI_API_KEY**: Whisper 전사용(음성 파일 업로드 시)
- **DATABASE_URL**: 기본 `file:./dev.db` (SQLite)
- **CRON_SECRET**(선택): Vercel cron 엔드포인트 보호용

## 주요 기능(MVP)
- **Google 로그인**(YouTube readonly 권한)
- **URL 즉시 분석**: `/api/analyze/url` (자막 기반 요약)
- **구독 최신 영상 요약**: `/api/subscriptions/sync` (구독 채널별 최신 1개씩 체크)
- **크론 자동화**: `vercel.json`의 `/api/cron/sync` (매일 09:00)

## 배포(Vercel)
- GitHub repo를 Vercel에 Import 하면 자동으로 Next.js로 빌드/배포됩니다.
- Vercel 프로젝트의 Environment Variables에 위 `.env` 항목을 동일하게 등록하세요.
