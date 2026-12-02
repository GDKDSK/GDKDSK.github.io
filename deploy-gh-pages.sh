#!/usr/bin/env bash
# 개돌킹의 공간 → GitHub Pages 배포 스크립트
# 저장소가 이미 있어야 합니다(이 스크립트는 저장소 생성 권한이 없을 때를 위해 분리됨).
# 사용법: ./deploy-gh-pages.sh [소유자/저장소] [로컬브랜치]
#   기본값: GDKDSK/GDKDSK.github.io  main
#   공개용(개인 일정 제목 가림)으로 올리려면 두 번째 인자에 public-safe
set -uo pipefail

REPO="${1:-GDKDSK/GDKDSK.github.io}"
BRANCH="${2:-main}"
OWNER="${REPO%%/*}"
NAME="${REPO##*/}"
HERE="$(cd "$(dirname "$0")" && pwd)"

echo "== 1. 저장소 확인: $REPO"
if ! gh api "repos/$REPO" >/dev/null 2>&1; then
  echo "FAIL: 저장소 $REPO 를 읽을 수 없습니다."
  echo "      아직 없거나, Pickle GitHub 연결에 이 저장소가 포함되지 않았습니다."
  exit 10
fi

echo "== 2. git 인증 설정"
gh auth setup-git

echo "== 3. 푸시 ($BRANCH → main)"
cd "$HERE" || exit 1
if ! git push -u "https://github.com/$REPO.git" "$BRANCH:main" 2>&1; then
  echo "FAIL: 푸시 실패"
  exit 11
fi

echo "== 4. GitHub Pages 활성화"
if gh api "repos/$REPO/pages" >/dev/null 2>&1; then
  echo "   이미 활성화되어 있습니다."
else
  gh api -X POST "repos/$REPO/pages" \
    -f "source[branch]=main" -f "source[path]=/" 2>&1 \
    || gh api -X POST "repos/$REPO/pages" -f build_type=legacy \
         -f "source[branch]=main" -f "source[path]=/" 2>&1
fi
gh api "repos/$REPO/pages" --jq '{status, html_url, source: .source.branch, path: .source.path, build_type}' 2>&1

echo "== 5. 빌드 대기"
for i in $(seq 1 20); do
  ST="$(gh api "repos/$REPO/pages/builds/latest" --jq '.status' 2>/dev/null)"
  echo "   [$i] build=$ST"
  [ "$ST" = "built" ] && break
  sleep 15
done

if [ "$OWNER" != "$NAME" ] && [ "$NAME" = "$OWNER.github.io" ]; then
  URL="https://$(echo "$OWNER" | tr '[:upper:]' '[:lower:]').github.io/"
else
  URL="https://$(echo "$OWNER" | tr '[:upper:]' '[:lower:]').github.io/$NAME/"
fi

echo "== 6. 접속 검증: $URL"
for i in $(seq 1 10); do
  CODE="$(curl -sS -o /tmp/pages_body.html -w '%{http_code}' "$URL")"
  echo "   [$i] HTTP $CODE"
  [ "$CODE" = "200" ] && break
  sleep 15
done
grep -o "<title>[^<]*</title>" /tmp/pages_body.html 2>/dev/null
echo "URL: $URL"
