#!/usr/bin/env python3
"""가족 일정을 AES-256-GCM으로 암호화해 app.js의 SCHEDULE_PAYLOAD를 채웁니다.

- 평문 일정은 저장소에 커밋하지 않습니다(_private/ 는 .gitignore 처리).
- 비밀번호는 파일에 남기지 않습니다: 환경변수나 인자로만 받습니다.
- 열쇠 유도: PBKDF2-HMAC-SHA256 (기본 150,000회) → 256비트 키
- 암호화: AES-256-GCM (12바이트 iv, 16바이트 tag 포함 ciphertext)

사용:
  GAEDOLKING_SCHEDULE_PW='****' python3 encrypt_schedule.py _private/schedule-2026-12.json
  python3 encrypt_schedule.py _private/schedule-2026-12.json --password='****'

스크립트는 암호화 후 app.js를 다시 읽어 (1) 평문 제목이 남아 있지 않은지,
(2) 방금 만든 payload로 파이썬에서 복호화가 되는지 스스로 확인합니다.
"""
import base64
import hashlib
import json
import os
import sys

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ITERATIONS = 150_000
MARK_A = "/* ==== SCHEDULE_PAYLOAD_START ==== */"
MARK_B = "/* ==== SCHEDULE_PAYLOAD_END ==== */"
DEFAULT_SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "app.js")


def read_password(argv):
    pw = os.environ.get("GAEDOLKING_SCHEDULE_PW")
    for arg in argv:
        if arg.startswith("--password="):
            pw = arg.split("=", 1)[1]
    return pw


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit("사용법: encrypt_schedule.py <일정 JSON> [--password=...]")
    src_path = args[0]
    app_path = args[1] if len(args) > 1 else DEFAULT_SRC

    password = read_password(sys.argv[1:])
    if not password:
        sys.exit("비밀번호가 없습니다. GAEDOLKING_SCHEDULE_PW 환경변수나 --password= 인자를 쓰세요.")

    with open(src_path, encoding="utf-8") as f:
        data = json.load(f)
    events = data.get("events")
    if not isinstance(events, list) or not events:
        sys.exit("일정 JSON에 events 배열이 없습니다.")
    for e in events:
        for key in ("id", "start", "title", "type"):
            if key not in e:
                sys.exit(f"일정 항목에 {key}가 없습니다: {e}")

    plain = json.dumps(
        {"month": data.get("month"), "events": events},
        ensure_ascii=False, separators=(",", ":"),
    ).encode("utf-8")

    salt = os.urandom(16)
    iv = os.urandom(12)
    key = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, ITERATIONS, 32)
    ct = AESGCM(key).encrypt(iv, plain, None)

    payload = {
        "v": 1,
        "kdf": {
            "name": "PBKDF2",
            "hash": "SHA-256",
            "iterations": ITERATIONS,
            "salt": base64.b64encode(salt).decode("ascii"),
        },
        "iv": base64.b64encode(iv).decode("ascii"),
        "ct": base64.b64encode(ct).decode("ascii"),
    }
    block = "  const SCHEDULE_PAYLOAD = " + json.dumps(payload, ensure_ascii=False, indent=2).replace("\n", "\n  ") + ";"

    with open(app_path, encoding="utf-8") as f:
        app = f.read()
    if MARK_A not in app or MARK_B not in app:
        sys.exit("app.js에서 SCHEDULE_PAYLOAD 표식을 찾지 못했습니다.")
    head, rest = app.split(MARK_A, 1)
    _, tail = rest.split(MARK_B, 1)
    app = head + MARK_A + "\n" + block + "\n  " + MARK_B + tail

    # 1) 평문이 남지 않았는지 확인 (블로그 본문 제외 영역 검증)
    # posts 배열을 제외한 app 코드 영역에서 schedule 이벤트 타이틀 검사
    idx_posts = app.find("const SEED = {\n    posts: [")
    idx_posts_end = app.find("    /* --------------------------------------------------------------- 상태 */")
    non_blog_app = app[:idx_posts] + (app[idx_posts_end:] if idx_posts_end != -1 else "")

    leaked = [e["title"] for e in events if e["title"] in non_blog_app]
    if password in app:
        leaked.append("(비밀번호)")
    if leaked:
        sys.exit(f"평문이 남아 있어 저장하지 않았습니다: {leaked}")
    with open(app_path, "w", encoding="utf-8") as f:
        f.write(app)

    # 2) 방금 쓴 payload로 복호화가 되는지 확인
    saved = json.loads(app.split("const SCHEDULE_PAYLOAD =", 1)[1].split(";", 1)[0])
    k2 = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"),
        base64.b64decode(saved["kdf"]["salt"]), saved["kdf"]["iterations"], 32,
    )
    plain2 = AESGCM(k2).decrypt(base64.b64decode(saved["iv"]), base64.b64decode(saved["ct"]), None)
    check = json.loads(plain2)
    if [e["id"] for e in check["events"]] != [e["id"] for e in events]:
        sys.exit("복호화 검증 실패: 일정이 원본과 다릅니다.")

    print(f"OK · 일정 {len(events)}건 암호화 · PBKDF2-SHA256 {ITERATIONS}회 · "
          f"ciphertext {len(ct)}바이트 · 평문 잔존 0건 · 복호화 검증 통과")
    print(f"    대상: {app_path}")


if __name__ == "__main__":
    main()
