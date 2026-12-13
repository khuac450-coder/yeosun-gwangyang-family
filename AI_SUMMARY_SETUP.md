# 10·19뉴스 AI 자동 요약 설정

뉴스 자동 요약은 관리자가 Pages CMS에서 글을 저장한 뒤 실행됩니다. GitHub Actions가 본문이 비어 있는 뉴스 항목을 찾고, Cloudflare Worker를 통해 OpenAI Responses API의 웹 검색으로 원문을 확인한 다음 요약문을 `body`와 비어 있는 `summary`에 저장합니다. 기사 전문은 저장하지 않습니다.

## 1. Cloudflare Worker 배포

저장소 루트에서 Wrangler를 사용해 Worker를 배포합니다.

```powershell
npx wrangler deploy --config worker/wrangler.toml
npx wrangler secret put OPENAI_API_KEY --config worker/wrangler.toml
npx wrangler secret put SUMMARY_WORKER_TOKEN --config worker/wrangler.toml
```

`OPENAI_API_KEY`는 OpenAI API 키이고 `SUMMARY_WORKER_TOKEN`은 임의의 긴 비밀 문자열입니다. 두 비밀값은 Cloudflare 명령 입력창에 직접 입력하세요. 채팅이나 GitHub 저장소의 파일에 넣지 마세요. 배포 후 Worker 주소는 `https://yeosun-news-summarizer.<Cloudflare 계정>.workers.dev` 형태입니다.

## 2. GitHub Actions 비밀값 등록

GitHub 저장소 `Settings → Secrets and variables → Actions`에서 Repository secrets를 추가합니다.

- `NEWS_SUMMARY_WORKER_URL`: Worker 주소 (예: `https://yeosun-news-summarizer.<계정>.workers.dev`)
- `NEWS_SUMMARY_WORKER_TOKEN`: Cloudflare Worker에 넣은 `SUMMARY_WORKER_TOKEN`과 같은 값

## 3. 관리자 사용

Pages CMS의 ‘10·19뉴스 기록’에서 제목, 언론사, 보도일, 원문 주소를 입력하고 저장합니다. 본문 요약은 비워 둡니다. GitHub Actions가 원문을 확인해 본문과 목록 요약을 채우며, 저장이 끝나면 방문자 페이지에도 표시됩니다.

원문에 접근할 수 없거나 요약 서비스가 오류를 반환하면 자동 등록하지 않습니다. 이 경우 원문 주소를 확인하거나 관리자가 본문을 직접 입력한 뒤 다시 저장합니다. 사람이 원문과 자동 요약을 확인한 후 공개하는 것을 권장합니다.

OpenAI API 사용료는 ChatGPT 구독과 별도로 OpenAI API 계정에 청구됩니다. 현재 웹 검색 도구 요금은 1,000회당 $10이며, 모델 입력·출력 토큰 비용이 추가됩니다. [OpenAI API 가격](https://platform.openai.com/pricing/), [웹 검색 도구 안내](https://developers.openai.com/api/docs/guides/tools-web-search), [Cloudflare Worker 비밀값 안내](https://developers.cloudflare.com/workers/configuration/secrets/)

