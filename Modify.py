import ast
from pathlib import Path

TARGET_FILE = "main.py"
REPLACEMENT_FILE = "replace.py"

target_text = Path(TARGET_FILE).read_text(encoding="utf-8")
replacement_text = Path(REPLACEMENT_FILE).read_text(encoding="utf-8")

target_tree = ast.parse(target_text)
replacement_tree = ast.parse(replacement_text)

new_funcs = {
    node.name: node
    for node in replacement_tree.body
    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
}

if not new_funcs:
    raise Exception("No function found in replace.py")

lines = target_text.splitlines()

replacements = []

for node in target_tree.body:
    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
        if node.name in new_funcs:
            new_code = ast.unparse(new_funcs[node.name])

            start = node.lineno - 1
            end = node.end_lineno

            replacements.append((start, end, new_code))

for start, end, code in reversed(replacements):
    lines[start:end] = code.splitlines()

Path(TARGET_FILE).write_text("\n".join(lines), encoding="utf-8")

print("Done.")