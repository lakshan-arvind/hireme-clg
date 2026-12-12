"""M2 Question Agent: quiz from the bank first, one checked LLM call for gaps, saved for reuse."""
import asyncio
import random
from collections import Counter

import pytest

from app.agents import question_agent
from app.agents.question_agent import _seed, build_quiz, validate_question
from app.database import db
from app.services import llm_usage
from app.services.skill_journey_service import strip_hidden_assessment


@pytest.fixture
def store(tmp_path, monkeypatch):
    monkeypatch.setattr("app.services.local_store.DATA_DIR", tmp_path)
    db.use_local = True
    from app.database import get_database
    return asyncio.run(get_database())


def run(coro):
    return asyncio.run(coro)


def fake_llm(monkeypatch, questions, calls):
    async def fake(**kwargs):
        calls.append(kwargs)
        llm_usage.record("quiz.generate", provider="test", model="m", ok=True, prompt_tokens=80, completion_tokens=300)
        result = {"questions": questions}
        return result if kwargs["validate"](result) else None
    monkeypatch.setattr("app.services.llm_service.call_llm_structured", fake)
    monkeypatch.setattr("app.services.llm_service.is_llm_configured", lambda: True)


def q(skill, difficulty, text, options=("Alpha", "Beta", "Gamma", "Delta"), ci=1):
    return {"skill": skill, "difficulty": difficulty, "question": text, "options": list(options),
            "correct_index": ci, "explanation": "Because."}


# ---------------------------------------------------------------- the starting bank
def test_seed_bank_is_complete_and_well_formed():
    seed = _seed()
    assert len(seed) == 108
    per = Counter((s["skill"], s["difficulty"]) for s in seed)
    assert len({s for s, _ in per}) == 18 and set(per.values()) == {2}
    assert len({s["id"] for s in seed}) == 108
    for item in seed:
        assert validate_question(item, {(item["skill"], item["difficulty"]): 1}), item["id"]


# ---------------------------------------------------------------- bank-only quizzes
def test_quiz_from_bank_uses_no_llm(store, monkeypatch):
    calls = []
    fake_llm(monkeypatch, [], calls)
    focus = [{"skill": "Python", "level": "Advanced"}, {"skill": "SQL", "level": "Beginner"},
             {"skill": "Docker", "level": "Intermediate"}, {"skill": "Git", "level": "Advanced"}]
    quiz = run(build_quiz(store, focus, rng=random.Random(0)))
    qs = quiz["questions"]
    assert len(qs) == 6 and not calls and quiz["stats"]["llm_calls"] == 0
    assert [(x["skill"], x["difficulty"]) for x in qs] == [
        ("Python", "hard"), ("Python", "hard"), ("SQL", "easy"), ("SQL", "easy"), ("Docker", "medium"), ("Docker", "medium")]
    assert len({x["question"] for x in qs}) == 6
    assert [x["id"] for x in qs] == [f"mcq_{n}" for n in range(1, 7)]


def test_options_are_shuffled_but_answer_kept(store):
    focus = [{"skill": "Python", "level": "Beginner"}]
    seed = {s["question"]: s for s in _seed()}
    positions = set()
    for i in range(8):
        for x in run(build_quiz(store, focus, rng=random.Random(i)))["questions"]:
            original = seed[x["question"]]
            assert x["options"][x["correct_index"]] == original["options"][original["correct_index"]]
            positions.add(x["correct_index"])
    assert len(positions) >= 3


def test_answers_hidden_from_student(store):
    quiz = run(build_quiz(store, [{"skill": "Git", "level": "Beginner"}]))
    public = strip_hidden_assessment({"mcq": quiz["questions"], "coding": []})
    for item in public["mcq"]:
        assert "correct_index" not in item and "explanation" not in item and "bank_id" not in item


# ---------------------------------------------------------------- gaps: one LLM call, checked, saved, reused
def test_gaps_filled_by_one_call_then_reused(store, monkeypatch):
    calls = []
    generated = [
        q("LangChain", "hard", "A LangChain agent loops forever calling one tool. What is the most likely cause?",
          ["The tool output never satisfies the stop condition", "Too few GPUs", "The vector store is empty", "Low temperature"], 0),
        q("LangChain", "hard", "Your chain's retriever returns stale data after a document update. Why?",
          ["The index was never re-embedded", "Python version", "The prompt is too short", "JSON mode is on"], 0),
        q("LangChain", "hard", "Too many questions for this gap, so this one is ignored entirely by the agent?"),
    ]
    fake_llm(monkeypatch, generated, calls)
    focus = [{"skill": "LangChain", "level": "Advanced"}, {"skill": "Python", "level": "Intermediate"},
             {"skill": "SQL", "level": "Intermediate"}]
    with llm_usage.scope() as usage:
        quiz = run(build_quiz(store, focus, rng=random.Random(0)))
    assert len(calls) == 1 and usage.summary()["calls"] == 1
    assert "LangChain, hard, 2 questions" in calls[0]["user"]
    assert calls[0]["max_tokens"] <= 2 * question_agent.TOKENS_PER_QUESTION + 60
    assert quiz["stats"] == {"from_bank": 4, "generated": 2, "saved_to_bank": 2, "fallback": 0, "llm_calls": 1}

    calls.clear()
    again = run(build_quiz(store, focus, rng=random.Random(1)))  # the next student
    assert not calls and again["stats"]["from_bank"] == 6 and again["stats"]["llm_calls"] == 0
    assert {x["question"] for x in again["questions"] if x["skill"] == "LangChain"} == {
        generated[0]["question"], generated[1]["question"]}


@pytest.mark.parametrize("bad", [
    q("Pinecone", "easy", "Three options only?", ["A", "B", "C"]),
    q("Pinecone", "easy", "Which index type does Pinecone use for search?", ["Graph", "Tree", "All of the above", "Hash"]),
    q("Pinecone", "easy", "Which of these options is repeated twice here?", ["Same", "same", "Other", "Third"]),
    q("Pinecone", "easy", "What does Pinecone's metadata filtering let you do in queries?",
      ["Use metadata filtering on results", "Train models", "Render charts", "Send emails"], 0),
    q("Kubernetes", "easy", "A question for a skill nobody asked for in this request?"),
    q("Pinecone", "easy", "Correct index out of range for this question here?", ci=7),
])
def test_bad_generated_questions_are_rejected(bad):
    assert validate_question(bad, {("Pinecone", "easy"): 1}) is None


def test_duplicate_of_bank_question_is_rejected(store, monkeypatch):
    calls = []
    seed_q = next(s for s in _seed() if s["skill"] == "RAG" or s["skill"] == "Retrieval-Augmented Generation")
    dup = {**seed_q, "skill": "Pinecone", "difficulty": "easy"}
    fresh = q("Pinecone", "easy", "Pinecone returns no results for a valid query vector. What should you check first?",
              ["The namespace the vectors were upserted into", "The CSS file", "The GPU driver", "The DNS cache"], 0)
    fake_llm(monkeypatch, [dup, fresh], calls)
    monkeypatch.setattr(question_agent, "bank_questions",
                        lambda db_, skill, d: _async([seed_q] if skill == "Pinecone" else [
                            s for s in _seed() if s["skill"] == skill and s["difficulty"] == d]))
    quiz = run(build_quiz(store, [{"skill": "Pinecone", "level": "Beginner"}], size=3, rng=random.Random(0)))
    texts = [x["question"] for x in quiz["questions"]]
    assert texts.count(seed_q["question"]) == 1 and fresh["question"] in texts


async def _async(value):
    return value


def test_llm_unavailable_uses_related_bank_questions(store, monkeypatch):
    monkeypatch.setattr("app.services.llm_service.is_llm_configured", lambda: False)
    quiz = run(build_quiz(store, [{"skill": "Pinecone", "level": "Beginner"}], rng=random.Random(0)))
    assert len(quiz["questions"]) == 6 and quiz["stats"]["fallback"] == 6 and quiz["stats"]["llm_calls"] == 0
    assert all(x["skill"] == "Pinecone" for x in quiz["questions"])  # labelled with the skill asked for
    seed_skills = {s["question"]: s["skill"] for s in _seed()}
    assert {seed_skills[x["question"]] for x in quiz["questions"]} <= {
        "Retrieval-Augmented Generation", "Data Structures", "Algorithms"}
