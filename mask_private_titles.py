#!/usr/bin/env python3
"""공개용(app.js)에서 '개인 일정' 항목의 제목을 가립니다.

UI는 개인 일정 제목을 잠금 표시로 가리지만, app.js 원본은 누구나 내려받아
볼 수 있으므로 공개 배포용으로는 제목 자체를 '개인 일정'으로 바꿉니다.
id·날짜·시간·종류는 그대로 두어 달력 표시에는 영향이 없습니다.
"""
import re
import shutil
import sys

path = sys.argv[1] if len(sys.argv) > 1 else "app.js"
src = open(path, encoding="utf-8").read()

pattern = re.compile(r"(title:\s*)'([^']*)'(,\s*type:\s*'[^']*',\s*visibility:\s*'private')")


def repl(m):
    return f"{m.group(1)}'개인 일정'{m.group(3)}"


new, count = pattern.subn(repl, src)
if count == 0:
    print("변경할 개인 일정이 없습니다.")
    sys.exit(0)

shutil.copyfile(path, path + ".bak")
open(path, "w", encoding="utf-8").write(new)
print(f"개인 일정 {count}건의 제목을 '개인 일정'으로 가렸습니다. (원본: {path}.bak)")
