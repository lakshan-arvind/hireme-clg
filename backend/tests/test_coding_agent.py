"""M3 Coding Agent: level-matched problems from the bank, graded by the sandbox's hidden tests."""
import random

import pytest

from app.agents import coding_agent
from app.agents.coding_agent import problems, select_problems
from app.services.coding_sandbox import evaluate_coding_submission

REFERENCE = {
    "two_sum": "def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n",
    "is_palindrome": "def is_palindrome(s):\n    t = [c.lower() for c in s if c.isalnum()]\n    return t == t[::-1]\n",
    "binary_search": "def binary_search(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n",
    "word_frequencies": "import re\nfrom collections import Counter\ndef word_frequencies(text):\n    return dict(Counter(re.findall(r'[a-z]+', text.lower())))\n",
    "moving_average": "def moving_average(values, k):\n    if k > len(values):\n        return []\n    return [round(sum(values[i:i + k]) / k, 2) for i in range(len(values) - k + 1)]\n",
    "valid_parentheses": "def is_valid(s):\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for c in s:\n        if c in '([{':\n            stack.append(c)\n        elif c in pairs:\n            if not stack or stack.pop() != pairs[c]:\n                return False\n    return not stack\n",
    "merge_intervals": "def merge_intervals(intervals):\n    out = []\n    for s, e in sorted(intervals):\n        if out and s <= out[-1][1]:\n            out[-1][1] = max(out[-1][1], e)\n        else:\n            out.append([s, e])\n    return out\n",
    "longest_unique_substring": "def longest_unique(s):\n    last, start, best = {}, 0, 0\n    for i, c in enumerate(s):\n        if c in last and last[c] >= start:\n            start = last[c] + 1\n        last[c] = i\n        best = max(best, i - start + 1)\n    return best\n",
    "cosine_similarity": "import math\ndef cosine_similarity(a, b):\n    na = math.sqrt(sum(x * x for x in a))\n    nb = math.sqrt(sum(y * y for y in b))\n    if not na or not nb:\n        return 0.0\n    return round(sum(x * y for x, y in zip(a, b)) / (na * nb), 4)\n",
    "parse_query_string": "def parse_query(qs):\n    out = {}\n    for part in qs.split('&'):\n        if not part:\n            continue\n        k, _, v = part.partition('=')\n        if k in out:\n            out[k] = out[k] + [v] if isinstance(out[k], list) else [out[k], v]\n        else:\n            out[k] = v\n    return out\n",
}


def test_every_problem_has_a_reference_solution():
    assert set(REFERENCE) == set(problems())


@pytest.mark.parametrize("pid", sorted(REFERENCE))
def test_reference_solution_passes_all_hidden_tests(pid):
    result = evaluate_coding_submission(pid, REFERENCE[pid])
    assert result["passed"] == result["total"] >= 4, result["feedback"]
    assert result["score"] == 100


@pytest.mark.parametrize("pid", sorted(REFERENCE))
def test_wrong_solution_fails(pid):
    fn = problems()[pid]["starter_code"].split("(")[0].replace("def ", "").strip()
    result = evaluate_coding_submission(pid, f"def {fn}(*args):\n    return None\n")
    assert result["score"] < 100


def test_bank_problems_are_well_formed():
    for p in problems().values():
        assert p["difficulty"] in {"easy", "medium"} and p["examples"] and p["hint"] and p["tags"]
        assert p["starter_code"].startswith("def ")


def test_legacy_problem_ids_still_grade():
    assert evaluate_coding_submission("code_1", REFERENCE["two_sum"])["score"] == 100
    assert evaluate_coding_submission("code_2", REFERENCE["is_palindrome"])["score"] == 100


@pytest.mark.parametrize("level,expected", [
    ("Advanced", ["medium", "medium"]),
    ("Intermediate", ["easy", "medium"]),
    ("Beginner", ["easy", "easy"]),
])
def test_difficulty_follows_python_level(level, expected):
    chosen = select_problems([{"skill": "Python", "level": level}], rng=random.Random(0))
    assert [p["difficulty"] for p in chosen] == expected
    assert chosen[0]["runner_id"] != chosen[1]["runner_id"]
    assert level in chosen[0]["level_basis"]


def test_problems_match_focus_skills():
    focus = [{"skill": "Python", "level": "Advanced"}, {"skill": "Machine Learning", "level": "Advanced"}]
    for seed in range(5):
        chosen = select_problems(focus, rng=random.Random(seed))
        assert chosen[0]["runner_id"] == "cosine_similarity"  # the only medium ML problem
    rest = select_problems([{"skill": "Natural Language Processing", "level": "Beginner"}], rng=random.Random(1))
    assert rest[0]["runner_id"] == "word_frequencies"


def test_public_problem_has_no_hidden_tests():
    for p in select_problems([{"skill": "Python", "level": "Intermediate"}]):
        assert "tests" not in p and p["test_cases"] and p["id"] in {"code_1", "code_2"}


def test_level_from_profile_when_python_not_in_focus():
    profile = {"all_skills": ["Python"], "experience": [], "projects": [
        {"name": "Bot", "technologies": ["Python"]}], "certifications": []}
    assert coding_agent.python_level([{"skill": "React", "level": "Advanced"}], profile) == "Intermediate"
    assert coding_agent.python_level([], None) == "Beginner"
