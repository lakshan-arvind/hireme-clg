"""M5 Report Agent: findings from real results by rules, one short LLM call for the summary."""
import asyncio

from app.agents import report_agent
from app.agents.report_agent import build_insights, skill_results
from app.services import llm_usage
from app.services.evaluation_service import build_detailed_report

SCORES = {"mcq": 50, "coding": 50, "interview": 62}
DETAILS = {
    "mcq": [
        {"skill": "Python", "difficulty": "hard", "correct": True, "question": "q1"},
        {"skill": "Python", "difficulty": "hard", "correct": True, "question": "q2"},
        {"skill": "SQL", "difficulty": "easy", "correct": False, "question": "q3"},
        {"skill": "SQL", "difficulty": "easy", "correct": False, "question": "q4"},
    ],
    "coding": [
        {"id": "code_1", "title": "Two Sum", "score": 100, "hidden_tests_passed": "5/5"},
        {"id": "code_2", "title": "Merge Intervals", "score": 0, "hidden_tests_passed": "0/6"},
    ],
    "interview": [
        {"stage": "technical", "stage_label": "Technical depth", "score": 80, "strengths": ["Explained trade-offs"], "improvements": []},
        {"stage": "behavioral", "stage_label": "Behavioural", "score": 45, "strengths": [], "improvements": ["Give the result of your actions"]},
    ],
}


def test_skill_results_weakest_first():
    rows = skill_results(DETAILS["mcq"])
    assert [(r["skill"], r["correct"], r["total"], r["percent"]) for r in rows] == [("SQL", 0, 2, 0), ("Python", 2, 2, 100)]


def test_insights_are_specific_to_the_answers():
    ins = build_insights(SCORES, DETAILS, 53)
    assert "Python: 2/2 quiz questions correct" in ins["strengths"]
    assert "Solved Two Sum: all hidden tests passed (5/5)" in ins["strengths"]
    assert "Interview (Technical depth): Explained trade-offs" in ins["strengths"]
    assert "Review SQL: 0/2 quiz questions correct" in ins["improvements"]
    assert any("Merge Intervals" in s for s in ins["improvements"])
    assert "Interview (Behavioural): Give the result of your actions" in ins["improvements"]
    actions = ins["structured_insights"]["top_3_actions"]
    assert actions[0] == "Revise SQL and retake the quiz" and len(actions) == 3
    assert ins["structured_insights"]["skill_focus"] == ["SQL"]
    assert ins["structured_insights"]["readiness_level"] == "Developing: start with quiz"


def _report():
    return asyncio.run(build_detailed_report("Laks", ["AI"], ["Python", "SQL"], SCORES, DETAILS,
                                             ["Generic strength"], ["Generic gap"],
                                             {"eligible_companies": [], "companies_unlock_with_improvement": [{"company": "X"}]}))


def test_report_uses_one_short_call(monkeypatch):
    calls = []

    async def fake(*, purpose, system, user, max_tokens, temperature=0.3, validate=None):
        calls.append({"purpose": purpose, "user": user, "max_tokens": max_tokens, "system": system})
        llm_usage.record(purpose, provider="test", model="m", ok=True, prompt_tokens=150, completion_tokens=90)
        reply = {"summary": "You scored 53% overall. Python is your clearest strength, with every question correct. "
                            "SQL is the gap to close first; revise it and retake the quiz."}
        return reply if validate(reply) else None

    monkeypatch.setattr("app.services.llm_service.call_llm_structured", fake)
    with llm_usage.scope() as usage:
        report = _report()
    assert usage.summary()["calls"] == 1 and calls[0]["purpose"] == "report.summary"  # baseline: 2 calls, ~890 tokens
    assert calls[0]["max_tokens"] <= report_agent.SUMMARY_MAX_TOKENS
    assert "Review SQL: 0/2" in calls[0]["user"] and "never invent" in calls[0]["system"]
    assert report["narrative"].startswith("You scored 53%") and report["narrative_source"] == "ai"
    assert report["skill_results"][0]["skill"] == "SQL"
    assert report["strengths"][0] == "Python: 2/2 quiz questions correct" and "Generic strength" in report["strengths"]


def test_report_without_llm_is_complete():
    report = _report()  # conftest turns the LLM off
    assert report["narrative_source"] == "rules"
    assert f"{report['overall_score']}%" in report["narrative"] and "Review SQL" in report["narrative"]
    assert report["structured_insights"]["top_3_actions"]
