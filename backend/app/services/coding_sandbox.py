"""Isolated Python coding evaluation: static analysis + hidden tests."""
import ast
import subprocess
import sys
import tempfile
import textwrap
from pathlib import Path
from typing import Any, Dict, List, Tuple

FORBIDDEN_NAMES = {
    "open",
    "exec",
    "eval",
    "compile",
    "__import__",
    "input",
    "breakpoint",
    "help",
    "exit",
    "quit",
}
FORBIDDEN_MODULES = {"os", "sys", "subprocess", "socket", "shutil", "pathlib", "importlib"}


def static_analyze_python(code: str) -> Dict[str, Any]:
    issues: List[str] = []
    warnings: List[str] = []
    if not code.strip():
        return {"safe": False, "issues": ["Empty submission"], "warnings": []}
    try:
        tree = ast.parse(code)
    except SyntaxError as exc:
        return {"safe": False, "issues": [f"Syntax error: {exc.msg}"], "warnings": []}

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                mod = alias.name.split(".")[0]
                if mod in FORBIDDEN_MODULES:
                    issues.append(f"Disallowed import: {mod}")
        elif isinstance(node, ast.ImportFrom):
            mod = (node.module or "").split(".")[0]
            if mod in FORBIDDEN_MODULES:
                issues.append(f"Disallowed import: {mod}")
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            if node.func.id in FORBIDDEN_NAMES:
                issues.append(f"Disallowed call: {node.func.id}()")
        elif isinstance(node, ast.Name) and node.id in FORBIDDEN_NAMES:
            if isinstance(getattr(node, "ctx", None), ast.Load):
                issues.append(f"Disallowed identifier: {node.id}")

    if len(code.splitlines()) > 120:
        warnings.append("Long submission — consider simplifying")

    return {"safe": len(issues) == 0, "issues": issues, "warnings": warnings}


def _run_hidden_tests(code: str, problem_id: str) -> Tuple[int, int, List[str]]:
    """Execute candidate code against hidden tests in a subprocess with timeout."""
    tests = _hidden_tests_for(problem_id)
    if not tests:
        return 0, 0, ["No hidden tests configured"]

    workdir = Path(tempfile.mkdtemp(prefix="hireme_code_"))
    solution_path = workdir / "solution.py"
    harness_path = workdir / "harness.py"
    try:
        solution_path.write_text(code, encoding="utf-8")
        calls = []
        for i, (call_expr, expected) in enumerate(tests):
            calls.append(
                f"""
try:
    actual = {call_expr}
    ok = actual == {expected!r}
    results.append(ok)
except Exception as e:
    results.append(False)
    errors.append(f"Test {i + 1}: {{type(e).__name__}}: {{e}}")
"""
            )
        harness_path.write_text(
            textwrap.dedent(
                f"""
import json
import solution
results = []
errors = []
{''.join(calls)}
print(json.dumps({{"passed": sum(results), "total": len(results), "errors": errors}}))
"""
            ),
            encoding="utf-8",
        )
        proc = subprocess.run(
            [sys.executable, str(harness_path)],
            capture_output=True,
            text=True,
            timeout=5,
            cwd=str(workdir),
        )
        if proc.returncode != 0:
            err = (proc.stderr or proc.stdout or "Execution failed").strip()[:300]
            return 0, len(tests), [err]
        import json

        data = json.loads(proc.stdout.strip().splitlines()[-1])
        return int(data["passed"]), int(data["total"]), data.get("errors", [])
    except subprocess.TimeoutExpired:
        return 0, len(tests), ["Execution timed out (5s limit)"]
    except Exception as exc:
        return 0, len(tests), [str(exc)]
    finally:
        try:
            for p in workdir.glob("*"):
                p.unlink(missing_ok=True)
            workdir.rmdir()
        except OSError:
            pass


def _hidden_tests_for(problem_id: str) -> List[Tuple[str, Any]]:
    bank = {
        "code_1": [
            ("solution.two_sum([2, 7, 11, 15], 9)", [0, 1]),
            ("solution.two_sum([3, 2, 4], 6)", [1, 2]),
            ("solution.two_sum([3, 3], 6)", [0, 1]),
        ],
        "code_2": [
            ("solution.is_palindrome('racecar')", True),
            ("solution.is_palindrome('hello')", False),
            ("solution.is_palindrome('')", True),
        ],
    }
    return bank.get(problem_id, [])


def evaluate_coding_submission(problem_id: str, code: str, language: str = "python") -> Dict[str, Any]:
    if language.lower() != "python":
        return {
            "score": 0,
            "passed": 0,
            "total": 0,
            "static_analysis": {"safe": False, "issues": ["Only Python sandbox supported"], "warnings": []},
            "feedback": "Submit Python code for automated grading.",
        }

    static = static_analyze_python(code)
    if not static["safe"]:
        return {
            "score": 0,
            "passed": 0,
            "total": len(_hidden_tests_for(problem_id)) or 1,
            "static_analysis": static,
            "feedback": "Code blocked by static analysis: " + "; ".join(static["issues"][:2]),
        }

    passed, total, errors = _run_hidden_tests(code, problem_id)
    score = round((passed / total) * 100) if total else 0
    feedback = "All hidden tests passed" if passed == total and total else (
        f"Passed {passed}/{total} hidden tests"
    )
    if errors:
        feedback += ". " + errors[0]

    return {
        "score": score,
        "passed": passed,
        "total": total,
        "static_analysis": static,
        "feedback": feedback,
        "errors": errors,
    }
