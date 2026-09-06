import re
from io import BytesIO
from typing import Any

SKILL_KEYWORDS = [
    "Python", "Java", "JavaScript", "TypeScript", "React", "React.js", "Node.js",
    "FastAPI", "Django", "Flask", "SQL", "PostgreSQL", "MongoDB", "Docker",
    "Kubernetes", "AWS", "Azure", "GCP", "Machine Learning", "Deep Learning",
    "PyTorch", "TensorFlow", "Git", "CI/CD", "REST API", "System Design",
    "Data Structures", "Algorithms", "HTML", "CSS", "Tailwind", "GraphQL",
    "Microservices", "Linux", "Agile", "Scrum", "OpenCV", "NLP", "LLM",
]

ATS_KEYWORDS = [
    "Python", "React", "FastAPI", "Docker", "Kubernetes", "Machine Learning",
    "PyTorch", "SQL", "REST", "API", "Git", "CI/CD", "System Design", "Agile",
]

SOFT_SKILLS = [
    "Problem Solving", "Communication", "Team Collaboration", "Leadership",
    "Critical Thinking", "Analytical Thinking", "Time Management",
]


def extract_text_from_bytes(content: bytes, filename: str) -> str:
    ext = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""

    if ext == "pdf":
        return _extract_pdf_text(content)
    if ext == "docx":
        return _extract_docx_text(content)
    if ext in {"doc", "txt"}:
        try:
            return content.decode("utf-8", errors="ignore")
        except Exception:
            return content.decode("latin-1", errors="ignore")
    raise ValueError(f"Unsupported file type: .{ext}")


def _extract_pdf_text(content: bytes) -> str:
    try:
        from pypdf import PdfReader
    except ImportError as exc:
        raise RuntimeError("pypdf is required for PDF parsing") from exc

    reader = PdfReader(BytesIO(content))
    pages = []
    for page in reader.pages:
        text = page.extract_text() or ""
        pages.append(text)
    return "\n".join(pages).strip()


def _extract_docx_text(content: bytes) -> str:
    try:
        from docx import Document
    except ImportError as exc:
        raise RuntimeError("python-docx is required for DOCX parsing") from exc

    doc = Document(BytesIO(content))
    return "\n".join(p.text for p in doc.paragraphs if p.text.strip())


def _find_skills(text: str) -> list[str]:
    lower = text.lower()
    found = []
    for skill in SKILL_KEYWORDS:
        if skill.lower() in lower and skill not in found:
            found.append(skill)
    return found[:20]


def _find_email(text: str) -> str | None:
    match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)
    return match.group(0) if match else None


def _find_phone(text: str) -> str | None:
    match = re.search(r"(\+?\d[\d\s\-()]{8,}\d)", text)
    return match.group(0).strip() if match else None


def _find_name(text: str) -> str:
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    if not lines:
        return "Candidate"
    first = lines[0]
    if "@" in first or any(ch.isdigit() for ch in first[:4]):
        return "Candidate"
    return first[:80]


def _extract_summary(text: str) -> str:
    patterns = [
        r"(?i)(professional summary|summary|profile|about me)[:\s-]*(.{40,400})",
        r"(?i)(objective)[:\s-]*(.{40,300})",
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.DOTALL)
        if match:
            summary = re.sub(r"\s+", " ", match.group(2)).strip()
            return summary[:500]
    lines = [ln.strip() for ln in text.splitlines() if len(ln.strip()) > 40]
    return lines[0][:500] if lines else "Professional summary extracted from uploaded resume."


def _extract_education(text: str) -> list[dict[str, str]]:
    entries = []
    degree_patterns = [
        r"(B\.?\s?Tech[^,\n]{0,80})",
        r"(M\.?\s?Tech[^,\n]{0,80})",
        r"(Bachelor[^,\n]{0,80})",
        r"(Master[^,\n]{0,80})",
    ]
    for pattern in degree_patterns:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            degree = match.group(1).strip()
            cgpa_match = re.search(r"(?:CGPA|GPA)[:\s]*([0-9.]+(?:\s*/\s*[0-9.]+)?)", text[match.start():match.start() + 200], re.I)
            year_match = re.search(r"(20\d{2}\s*[-–]\s*(?:20\d{2}|Present))", text[match.start():match.start() + 120], re.I)
            entries.append({
                "degree": degree,
                "institute": "Extracted from resume",
                "duration": year_match.group(1) if year_match else "—",
                "cgpa": cgpa_match.group(1) if cgpa_match else "—",
            })
            if len(entries) >= 2:
                break
    if not entries:
        entries.append({
            "degree": "Degree information found in resume",
            "institute": "See uploaded document",
            "duration": "—",
            "cgpa": "—",
        })
    return entries


def _extract_experience(text: str) -> list[dict[str, str]]:
    entries = []
    intern_pattern = re.compile(
        r"(?i)((?:intern|engineer|developer|analyst|research)[^\n]{0,60})\s*(?:at|@|-)\s*([A-Za-z0-9 &.\-]{2,40})",
    )
    for match in intern_pattern.finditer(text):
        entries.append({
            "role": match.group(1).strip(),
            "company": match.group(2).strip(),
            "duration": "Extracted from resume",
            "desc": "Experience details parsed from uploaded resume content.",
        })
        if len(entries) >= 3:
            break
    if not entries:
        entries.append({
            "role": "Professional Experience",
            "company": "See resume",
            "duration": "—",
            "desc": "Detailed experience available in the uploaded PDF.",
        })
    return entries


def _extract_projects(text: str) -> list[dict[str, str]]:
    projects = []
    for line in text.splitlines():
        if re.search(r"(?i)\b(project|built|developed|architected)\b", line) and len(line.strip()) > 20:
            title = line.strip()[:80]
            projects.append({
                "title": title,
                "tech": "Extracted from resume",
                "desc": line.strip()[:200],
            })
        if len(projects) >= 4:
            break
    if not projects:
        projects.append({
            "title": "Projects listed in resume",
            "tech": "See document",
            "desc": "Project details available in uploaded file.",
        })
    return projects


def _calculate_ats_score(text: str, skills: list[str]) -> dict[str, Any]:
    lower = text.lower()
    highlights = []
    missing = []

    for kw in ATS_KEYWORDS:
        if kw.lower() in lower or any(kw.lower() in s.lower() for s in skills):
            highlights.append(f"Keyword present: {kw}")
        else:
            missing.append(kw)

    action_verbs = ["built", "developed", "designed", "implemented", "led", "improved", "optimized"]
    verb_hits = sum(1 for v in action_verbs if v in lower)
    if verb_hits >= 3:
        highlights.append(f"Strong action verbs detected ({verb_hits})")
    else:
        missing.append("More action verbs recommended")

    if re.search(r"\d+%|\d+\+", text):
        highlights.append("Quantifiable achievements detected")
    else:
        missing.append("Add measurable impact metrics")

    score = min(98, max(55, 60 + len(highlights) * 4 - len(missing)))

    return {
        "score": score,
        "highlights": highlights[:6],
        "improvements": [f"Missing keyword: {m}" if not m.endswith("recommended") and not m.startswith("Add") else m for m in missing[:4]],
        "suggested_keywords": missing[:6],
    }


def parse_resume(content: bytes, filename: str, target_role: str = "Software Engineer") -> dict[str, Any]:
    text = extract_text_from_bytes(content, filename)
    if len(text.strip()) < 20:
        raise ValueError("Could not extract enough text from the uploaded resume. Try a text-based PDF.")

    skills = _find_skills(text)
    ats = _calculate_ats_score(text, skills)

    analysis = {
        "candidate_name": _find_name(text),
        "contact_email": _find_email(text),
        "contact_phone": _find_phone(text),
        "summary": _extract_summary(text),
        "education": _extract_education(text),
        "experience": _extract_experience(text),
        "projects": _extract_projects(text),
        "technical_skills": skills,
        "soft_skills": SOFT_SKILLS[:4],
        "certifications": [],
        "target_role": target_role,
        "ats_score": ats["score"],
        "ats_highlights": ats["highlights"],
        "ats_improvements": ats["improvements"],
        "suggested_keywords": ats["suggested_keywords"],
        "parsed_text_preview": text[:1200],
        "word_count": len(text.split()),
    }
    return analysis
