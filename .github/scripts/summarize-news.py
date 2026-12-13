import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path


DATA_FILE = Path("data/yeosun-news.json")
WORKER_URL = os.environ.get("NEWS_SUMMARY_WORKER_URL", "").strip().rstrip("/")
WORKER_TOKEN = os.environ.get("NEWS_SUMMARY_WORKER_TOKEN", "").strip()


def summarize(article):
    request_body = json.dumps({
        "url": article.get("sourceUrl", ""),
        "title": article.get("title", ""),
        "publisher": article.get("publisher", ""),
        "date": article.get("date", ""),
    }).encode("utf-8")
    request = urllib.request.Request(
        f"{WORKER_URL}/summarize",
        data=request_body,
        headers={
            "Authorization": f"Bearer {WORKER_TOKEN}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=90) as response:
            result = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")[:500]
        raise RuntimeError(f"요약 서비스 응답 오류 ({error.code}): {detail}") from error
    except Exception as error:
        raise RuntimeError(f"요약 서비스에 연결하지 못했습니다: {error}") from error
    body = str(result.get("body", "")).strip()
    if not body:
        raise RuntimeError("AI가 비어 있는 요약 결과를 반환했습니다.")
    return body


def main():
    if not WORKER_URL or not WORKER_TOKEN:
        print("오류: NEWS_SUMMARY_WORKER_URL 또는 NEWS_SUMMARY_WORKER_TOKEN 비밀값이 설정되지 않았습니다.")
        print("Cloudflare Worker 배포와 GitHub Actions 비밀값 설정 후 워크플로를 다시 실행해 주세요.")
        sys.exit(1)
    if not WORKER_URL.startswith("https://"):
        print("NEWS_SUMMARY_WORKER_URL은 https 주소여야 합니다.")
        sys.exit(1)
    articles = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    if not isinstance(articles, list):
        raise RuntimeError("data/yeosun-news.json은 게시글 목록이어야 합니다.")
    pending = [item for item in articles if item.get("sourceUrl") and not str(item.get("body", "")).strip()]
    if not pending:
        print("원문 주소가 있고 본문 요약이 비어 있는 뉴스가 없습니다.")
        return
    if len(pending) > 10:
        raise RuntimeError("한 번에 자동 요약할 수 있는 글은 최대 10건입니다. 나누어 저장해 주세요.")

    generated = []
    for article in pending:
        title = str(article.get("title", "제목 없음"))
        print(f"요약 중: {title}")
        generated.append((article, summarize(article)))

    for article, body in generated:
        article["body"] = body
        article["aiSummary"] = True
        if not str(article.get("summary", "")).strip():
            article["summary"] = body
    DATA_FILE.write_text(json.dumps(articles, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(generated)}건의 기사 요약을 저장했습니다.")


if __name__ == "__main__":
    main()

