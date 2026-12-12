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

class InvalidResumeError(ValueError):
    """Raised when an uploaded document is unreadable or does not look like a resume."""


# Section headings typically found in a resume, grouped so synonyms count once.
RESUME_SECTION_PATTERNS = {
    "education": r"\b(education|academic (?:background|qualifications?|details|profile)|educational qualifications?|qualifications?)\b",
    "experience": r"\b(experience|employment|work history|internships?|intern|professional background)\b",
    "skills": r"\b(skills|technical skills|key skills|core competencies|technologies|tech stack|tools)\b",
    "projects": r"\b(projects?|academic projects?|personal projects?|portfolio)\b",
    "summary": r"\b(summary|career objective|objective|profile|about me)\b",
    "achievements": r"\b(certifications?|achievements?|awards?|honou?rs|accomplishments)\b",
    "activities": r"\b(extra[- ]?curricular|co[- ]?curricular|activities|volunteer(?:ing)?|positions? of responsibility|hobbies|languages known|declaration|references)\b",
}

EDUCATION_SIGNAL = re.compile(
    r"(?i)\b(b\.?\s?tech|m\.?\s?tech|b\.?\s?e\b|m\.?\s?e\b|b\.?\s?sc|m\.?\s?sc|b\.?\s?com|m\.?\s?com|bca|mca|mba|"
    r"bachelor|master|ph\.?\s?d|diploma|university|college|institute|school|cgpa|gpa|percentage|hsc|ssc|10th|12th|class x|class xii)\b"
)
DATE_RANGE_SIGNAL = re.compile(
    r"(?i)\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+)?(19|20)\d{2}\s*(?:-|–|—|to)\s*"
    r"((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+)?((19|20)\d{2}|present|current|now|date)\b"
)
PHONE_SIGNAL = re.compile(r"(?<!\d)(?:\+?\d{1,3}[\s-]?)?\(?\d{3,5}\)?[\s-]?\d{3,5}[\s-]?\d{0,5}(?!\d)")
PROFILE_LINK_SIGNAL = re.compile(r"(?i)(linkedin\.com|github\.com|gitlab\.com|leetcode\.com|portfolio|behance\.net)")

# Phrases that strongly indicate some other kind of document.
NON_RESUME_MARKERS = [
    r"\binvoice\b", r"\breceipt\b", r"\bbill to\b", r"\bamount due\b", r"\bgstin\b",
    r"\bopening balance\b", r"\baccount statement\b", r"\btable of contents\b", r"\bchapter\s+\d+",
    r"\babstract\b", r"\bet al\.", r"\blorem ipsum\b", r"\bterms and conditions\b", r"\bquestion paper\b",
    r"\banswer (?:any|all) (?:the )?(?:following )?questions\b", r"\bsyllabus\b", r"\bthis is to certify\b",
    r"\bwe are pleased to offer\b", r"\bdear (?:sir|madam|hiring manager)\b", r"\bassignment\s*(?:no|#)",
    r"\blab manual\b", r"\bmarks obtained\b", r"\bterms of service\b", r"\bprivacy policy\b",
]

MIN_RESUME_SCORE = 7
MAX_RESUME_WORDS = 3000

FILE_SIGNATURES = {
    "pdf": (b"%PDF",),
    "docx": (b"PK\x03\x04",),
    "doc": (b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1", b"{\\rtf"),
}

SOFT_SKILLS = [
    "Problem Solving", "Communication", "Team Collaboration", "Leadership",
    "Critical Thinking", "Analytical Thinking", "Time Management",
]


def _check_signature(content: bytes, ext: str) -> None:
    signatures = FILE_SIGNATURES.get(ext)
    if not signatures:
        return
    head = content[:1024].lstrip()
    if not any(head.startswith(sig) for sig in signatures):
        raise InvalidResumeError(
            f"The uploaded file is not a valid .{ext} document. It may be corrupted or renamed from another "
            "file type. Please upload your resume as a real PDF, DOC or DOCX file."
        )


def extract_text_from_bytes(content: bytes, filename: str) -> str:
    ext = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""

    if ext == "txt":
        return content.decode("utf-8", errors="ignore")
    if ext not in {"pdf", "docx", "doc"}:
        raise ValueError(f"Unsupported file type: .{ext}")

    _check_signature(content, ext)
    try:
        if ext == "pdf":
            return _extract_pdf_text(content)
        if ext == "docx":
            return _extract_docx_text(content)
        return _extract_doc_text(content)
    except (InvalidResumeError, RuntimeError):
        raise
    except Exception as exc:
        raise InvalidResumeError(
            "We couldn't read this file. It may be corrupted or password-protected. "
            "Please upload an unlocked PDF, DOC or DOCX copy of your resume."
        ) from exc


def _extract_pdf_text(content: bytes) -> str:
    try:
        from pypdf import PdfReader
    except ImportError as exc:
        raise RuntimeError("pypdf is required for PDF parsing") from exc

    reader = PdfReader(BytesIO(content))
    if reader.is_encrypted:
        try:
            reader.decrypt("")
        except Exception as exc:
            raise InvalidResumeError(
                "This PDF is password-protected. Please upload an unlocked copy of your resume."
            ) from exc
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
    lines = [p.text for p in doc.paragraphs if p.text.strip()]
    # Many resume templates lay content out in tables.
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    if p.text.strip() and p.text not in lines:
                        lines.append(p.text)
    return "\n".join(lines)


def _extract_doc_text(content: bytes) -> str:
    """Best-effort text from legacy .doc / .rtf: collect readable text runs."""
    if content.lstrip().startswith(b"{\\rtf"):
        raw = content.decode("latin-1", errors="ignore")
        raw = re.sub(r"\\[a-z]+-?\d* ?|[{}]", " ", raw)
        return re.sub(r"[ \t]+", " ", raw)
    runs = re.findall(r"[\x20-\x7e\t\r\n]{4,}", content.decode("utf-16-le", errors="ignore"))
    runs += re.findall(r"[\x20-\x7e\t\r\n]{4,}", content.decode("latin-1", errors="ignore"))
    return "\n".join(r.strip() for r in runs if re.search(r"[A-Za-z]{3,}", r))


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


def assess_resume_likelihood(text: str) -> dict[str, Any]:
    """Score how much extracted text looks like a resume/CV.

    Combines positive signals (contact details, section headings, education,
    date ranges, recognised skills) with penalties for markers of other document
    types (invoices, papers, certificates, letters, question papers...).
    """
    lower = text.lower()
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    heading_lines = [ln.lower() for ln in lines if len(ln.split()) <= 6]
    word_count = len(text.split())

    heading_sections = {
        name for name, pattern in RESUME_SECTION_PATTERNS.items()
        if any(re.search(pattern, ln) for ln in heading_lines)
    }
    body_sections = {
        name for name, pattern in RESUME_SECTION_PATTERNS.items()
        if name not in heading_sections and re.search(pattern, lower)
    }

    has_email = bool(_find_email(text))
    has_phone = any(len(re.sub(r"\D", "", m)) >= 10 for m in PHONE_SIGNAL.findall(text))
    has_link = bool(PROFILE_LINK_SIGNAL.search(text))
    has_education = bool(EDUCATION_SIGNAL.search(text))
    has_dates = bool(DATE_RANGE_SIGNAL.search(text))
    skills = _find_skills(text)
    negatives = [m for m in NON_RESUME_MARKERS if re.search(m, lower)]

    score = (
        (2 if has_email else 0)
        + (1 if has_phone else 0)
        + (1 if has_link else 0)
        + 2 * min(len(heading_sections), 5)
        + min(len(body_sections), 3)
        + (2 if has_education else 0)
        + (1 if has_dates else 0)
        + (2 if len(skills) >= 3 else 1 if skills else 0)
        - 3 * len(negatives)
    )
    if word_count < 15:
        score -= 3
    if word_count > MAX_RESUME_WORDS:
        score -= 4

    # Distinct kinds of resume content: named sections, education details, a skill list.
    structure = len(heading_sections) + len(body_sections) + (1 if has_education else 0) + (1 if len(skills) >= 3 else 0)
    missing = []
    if not (has_email or has_phone):
        missing.append("contact details (email or phone number)")
    if structure < 3:
        missing.append("resume sections such as Education, Skills, Experience or Projects")
    if not has_education:
        missing.append("education details")

    is_resume = (
        score >= MIN_RESUME_SCORE
        and (has_email or has_phone)
        and structure >= 3
        and len(negatives) < 2
    )
    return {
        "is_resume": is_resume,
        "score": score,
        "sections_found": sorted(heading_sections | body_sections),
        "missing": missing,
        "non_resume_markers": len(negatives),
        "word_count": word_count,
    }


def validate_resume_text(text: str) -> dict[str, Any]:
    """Raise InvalidResumeError when the text does not look like a resume."""
    if len(text.strip()) < 20:
        raise InvalidResumeError(
            "We couldn't find readable text in this file. If it is a scanned image or photo, "
            "please upload a text-based PDF or DOCX version of your resume."
        )
    result = assess_resume_likelihood(text)
    if not result["is_resume"]:
        hint = f" We couldn't find {', '.join(result['missing'])}." if result["missing"] else ""
        raise InvalidResumeError(
            "This document doesn't look like a resume." + hint
            + " Please upload your correct resume (PDF, DOC or DOCX) to continue."
        )
    return result


def parse_resume(content: bytes, filename: str, target_role: str = "Software Engineer") -> dict[str, Any]:
    text = extract_text_from_bytes(content, filename)
    validation = validate_resume_text(text)
    return build_analysis(text, validation, target_role)


def build_analysis(text: str, validation: dict[str, Any], target_role: str = "Software Engineer") -> dict[str, Any]:
    """ATS-style analysis of resume text that has already been validated."""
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
        "resume_validation": {
            "is_resume": True,
            "score": validation["score"],
            "sections_found": validation["sections_found"],
        },
    }
    return analysis
