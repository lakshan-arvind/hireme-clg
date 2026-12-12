"""Answer Analysis Agent: NLP digest of interview answers (no LLM)."""
import pytest

from app.agents.answer_agent import analyse, evidence_score, feedback, intent, numbers, ownership, technologies, update_memory

Q = "Tell me about a project where you used Python."


@pytest.mark.parametrize("text,expected", [
    ("Sorry, could you repeat the question?", "repeat"),
    ("Pardon? I didn't catch that.", "repeat"),
    ("What do you mean by that?", "clarify"),
    ("Could you explain the question a bit more?", "clarify"),
    ("I don't know, I have never used it.", "dont_know"),
    ("skip", "skip"),
    ("Next question please", "skip"),
    ("I built a chatbot with Python and FastAPI for my college library.", "answer"),
    # Long answers that mention a cue phrase are still answers.
    ("I don't know everything about Kubernetes, but I deployed our FastAPI service on it with Helm charts, "
     "set up autoscaling for 3 environments and cut the deployment time from an hour to ten minutes.", "answer"),
])
def test_intent(text, expected):
    assert intent(Q, text) == expected


def test_extraction():
    text = "I built REST APIs in FastAPI serving 10k requests a day; we cut costs by 30% for 2,000 students in 2023."
    assert technologies(text)[:2] == ["REST APIs", "FastAPI"]
    assert numbers(text) == ["10k", "30%", "2,000 students"]  # the year alone is not evidence
    assert ownership("We did it as a team, our lead decided.") == "we"
    assert ownership("I wrote it and my tests caught the bug.") == "I"
    assert ownership("It was a website.") == "unclear"


def test_digest_omits_empty_fields_and_scores_specific_answers_higher():
    strong = analyse(Q, "I built a resume parser in Python that read 500 resumes. As a result screening took 40% less time.")
    vague = analyse(Q, "Um, basically we kind of made some stuff, you know, like a website or something, sort of.")
    assert {"tech", "numbers", "actions"} <= set(strong) and "tech" not in vague and "numbers" not in vague
    assert evidence_score(strong) >= evidence_score(vague) + 25
    assert vague.get("filler", 0) >= 3
    good, bad = feedback(vague)
    assert "Say what you did yourself, not only the team" in bad


def test_memory_accumulates():
    m = update_memory({}, "I built a resume parser with Python.", analyse(Q, "I built a resume parser with Python."))
    m = update_memory(m, "I developed a chatbot using FastAPI for 300 users.",
                      analyse(Q, "I developed a chatbot using FastAPI for 300 users."))
    assert m["projects"] == ["resume parser", "chatbot"] and "FastAPI" in m["tech"] and m["numbers"] == ["300 users"]
