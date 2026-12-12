"""Resume Agent: verifies an uploaded file is a resume and extracts it into structured JSON.

It is entirely rule-based, so reading a resume costs no LLM tokens. Its output uses the
same skill categories as the structured job description JSON, so later agents
(Matching, Quiz, Evaluation...) can compare a candidate with a job directly.

The output holds no raw resume text, only the extracted fields.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import date, datetime, timezone
from typing import Any

from app.services.resume_parser import extract_text_from_bytes, validate_resume_text

INVALID_DOCUMENT_MESSAGE = "Invalid document, try again to upload the resume."
ALLOWED_EXTENSIONS = {"pdf", "doc", "docx"}
AGENT_VERSION = "1.0"


class InvalidDocumentError(ValueError):
    """The upload is not a readable PDF/DOC/DOCX resume. str() is the user-facing message."""

    def __init__(self, reason: str = ""):
        super().__init__(INVALID_DOCUMENT_MESSAGE)
        self.reason = reason  # internal detail, for logs and tests only


# --------------------------------------------------------------------------- skills catalog
# canonical name -> aliases. Categories mirror the job JSON's technical_requirements keys.
# Aliases in STRICT_ALIASES are common words, so they only count inside the Skills section.
SKILL_CATALOG: dict[str, dict[str, list[str]]] = {
    "programming_languages": {
        "Python": ["python"], "Java": ["java"], "JavaScript": ["javascript", "js", "es6"],
        "TypeScript": ["typescript", "ts"], "C": ["c"], "C++": ["c++", "cpp"], "C#": ["c#"],
        "Go": ["golang", "go"], "Rust": ["rust"], "Kotlin": ["kotlin"], "Swift": ["swift"],
        "R": ["r"], "SQL": ["sql"], "PHP": ["php"], "Ruby": ["ruby"], "Scala": ["scala"],
        "Bash": ["bash", "shell scripting"], "Dart": ["dart"],
    },
    "machine_learning": {
        "Machine Learning": ["machine learning", "ml"], "Deep Learning": ["deep learning", "dl"],
        "Natural Language Processing": ["natural language processing", "nlp"],
        "Computer Vision": ["computer vision"], "TensorFlow": ["tensorflow"], "PyTorch": ["pytorch"],
        "Scikit-learn": ["scikit-learn", "scikit learn", "sklearn"], "Keras": ["keras"],
        "Pandas": ["pandas"], "NumPy": ["numpy"], "OpenCV": ["opencv"], "XGBoost": ["xgboost"],
        "Hugging Face": ["hugging face", "huggingface", "transformers"],
        "Data Analysis": ["data analysis", "data analytics"], "Statistics": ["statistics"],
    },
    "generative_ai": {
        "Large Language Models": ["large language models", "large language model", "llms", "llm"],
        "Generative AI": ["generative ai", "genai", "gen ai"],
        "Retrieval-Augmented Generation": ["retrieval-augmented generation", "retrieval augmented generation", "rag"],
        "Prompt Engineering": ["prompt engineering"],
        "AI Agents": ["ai agents", "ai agent", "agentic ai", "agentic"],
        "LangChain": ["langchain"], "LangGraph": ["langgraph"], "LlamaIndex": ["llamaindex", "llama index"],
        "LLM Fine-tuning": ["fine-tuning", "fine tuning", "finetuning", "lora", "qlora"],
        "OpenAI API": ["openai api", "openai"], "Embeddings": ["embeddings", "embedding"],
    },
    "vector_databases": {
        "FAISS": ["faiss"], "Pinecone": ["pinecone"], "ChromaDB": ["chromadb", "chroma db", "chroma"],
        "Weaviate": ["weaviate"], "Milvus": ["milvus"], "Qdrant": ["qdrant"], "pgvector": ["pgvector"],
    },
    "backend_development": {
        "FastAPI": ["fastapi"], "Django": ["django"], "Flask": ["flask"],
        "Node.js": ["node.js", "nodejs", "node"], "Express.js": ["express.js", "expressjs", "express"],
        "Spring Boot": ["spring boot", "spring"], "REST APIs": ["rest apis", "rest api", "restful", "rest"],
        "GraphQL": ["graphql"], "Microservices": ["microservices", "microservice"],
        "Backend Integration": ["backend integration"],
    },
    "frontend_development": {
        "React": ["react.js", "reactjs", "react"], "Next.js": ["next.js", "nextjs"],
        "Angular": ["angular"], "Vue.js": ["vue.js", "vuejs", "vue"], "HTML": ["html5", "html"],
        "CSS": ["css3", "css"], "Tailwind CSS": ["tailwind css", "tailwindcss", "tailwind"],
        "Redux": ["redux"],
    },
    "databases": {
        "PostgreSQL": ["postgresql", "postgres"], "MySQL": ["mysql"], "MongoDB": ["mongodb", "mongo"],
        "SQLite": ["sqlite"], "Redis": ["redis"], "Supabase": ["supabase"], "Firebase": ["firebase"],
        "Oracle": ["oracle"],
    },
    "cloud_and_deployment": {
        "AWS": ["aws", "amazon web services"], "Azure": ["azure", "microsoft azure"],
        "Google Cloud Platform": ["google cloud platform", "google cloud", "gcp"],
        "Docker": ["docker"], "Kubernetes": ["kubernetes", "k8s"], "CI/CD": ["ci/cd", "ci cd", "cicd"],
        "Jenkins": ["jenkins"], "GitHub Actions": ["github actions"], "Terraform": ["terraform"],
        "Linux": ["linux"], "MLOps": ["mlops"], "MLflow": ["mlflow"], "Model Monitoring": ["model monitoring"],
    },
    "tools": {
        "Git": ["git"], "GitHub": ["github"], "Jira": ["jira"], "Postman": ["postman"],
        "Tableau": ["tableau"], "Power BI": ["power bi", "powerbi"], "Excel": ["ms excel", "excel"],
        "Jupyter": ["jupyter notebook", "jupyter"],
    },
    "core_computer_science": {
        "Data Structures": ["data structures", "dsa"], "Algorithms": ["algorithms"],
        "Object-Oriented Programming": ["object-oriented programming", "object oriented programming", "oops", "oop"],
        "System Design": ["system design"], "DBMS": ["dbms", "database management systems"],
        "Operating Systems": ["operating systems"], "Computer Networks": ["computer networks"],
        "Agile": ["agile"], "Scrum": ["scrum"],
    },
}
STRICT_ALIASES = {"c", "r", "go", "ts", "js", "dl", "rust", "swift", "dart", "spring", "express", "node",
                  "rest", "vue", "react", "chroma", "oracle", "excel", "agentic", "embedding", "transformers",
                  "statistics", "angular", "ruby", "scala", "mongo", "openai", "ml"}
# Strict aliases that are still unambiguous in a project line ("React, Node.js, MongoDB").
PROSE_SAFE_ALIASES = {"react", "node", "vue", "express", "mongo", "openai", "angular", "ml"}

SOFT_SKILLS = {
    "Communication": ["communication"], "Leadership": ["leadership", "led a team", "team lead"],
    "Teamwork": ["teamwork", "team player", "collaboration", "collaborated"],
    "Problem Solving": ["problem solving", "problem-solving"], "Analytical Thinking": ["analytical"],
    "Time Management": ["time management"], "Critical Thinking": ["critical thinking"],
    "Adaptability": ["adaptability", "adaptable"],
}

# --------------------------------------------------------------------------- sections
SECTION_HEADINGS = {
    "summary": ["summary", "professional summary", "career summary", "profile", "professional profile",
                "about me", "objective", "career objective", "about"],
    "education": ["education", "academic background", "academic qualifications", "academics",
                  "educational qualifications", "educational qualification", "qualifications",
                  "education details", "academic details"],
    "experience": ["experience", "work experience", "professional experience", "employment",
                   "employment history", "work history", "internships", "internship",
                   "internship experience", "experience & internships"],
    "skills": ["skills", "technical skills", "key skills", "core competencies", "technologies",
               "tech stack", "skills & tools", "skills and tools", "technical expertise", "skill set", "skillset"],
    "projects": ["projects", "academic projects", "personal projects", "key projects", "project", "project work"],
    "certifications": ["certifications", "certification", "certificates", "licenses & certifications",
                       "courses", "courses & certifications", "certifications & courses"],
    "achievements": ["achievements", "awards", "honors", "honours", "accomplishments",
                     "awards & achievements", "achievements & awards"],
    "activities": ["extracurricular activities", "extra-curricular activities", "activities",
                   "positions of responsibility", "volunteering", "leadership", "hobbies", "interests"],
    "languages": ["languages", "languages known"],
    "declaration": ["declaration", "references"],
}
_HEADING_LOOKUP = {syn: name for name, syns in SECTION_HEADINGS.items() for syn in syns}

BULLET = re.compile(r"^\s*[-•*▪●◦·–o»>]\s+")
EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE = re.compile(r"(?<![\d])(\+?\d[\d\s\-()]{8,}\d)(?![\d])")
URL = re.compile(r"(?i)\b((?:https?://)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|in|io|dev|me|org|net|ai|app)(?:/[^\s|,]*)?)")

MONTHS = {m: i for i, m in enumerate(
    ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], start=1)}
_MON = r"(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?"
DATE_RANGE = re.compile(
    rf"(?i)(?P<sm>{_MON})?\s*(?P<sy>(?:19|20)\d{{2}})?\s*(?:-|–|—|to|till)\s*"
    rf"(?:(?P<em>{_MON})\s*)?(?P<ey>(?:19|20)\d{{2}}|present|current|now|date|ongoing)"
)
SINGLE_YEAR = re.compile(r"\b((?:19|20)\d{2})\b")

DEGREES = [  # (pattern, canonical, level)
    (r"ph\.?\s?d|doctorate", "Ph.D", 5),
    (r"m\.?\s?tech", "M.Tech", 4), (r"m\.?\s?e\b\.?", "M.E.", 4), (r"m\.?\s?sc", "M.Sc", 4),
    (r"\bmca\b", "MCA", 4), (r"\bmba\b", "MBA", 4), (r"m\.?\s?com\b", "M.Com", 4),
    (r"master(?:'?s)?(?:\s+of\s+[a-z]+)?", "Master's Degree", 4),
    (r"b\.?\s?tech", "B.Tech", 3), (r"b\.?\s?e\b\.?", "B.E.", 3), (r"b\.?\s?sc", "B.Sc", 3),
    (r"\bbca\b", "BCA", 3), (r"b\.?\s?com\b", "B.Com", 3), (r"\bbba\b", "BBA", 3),
    (r"bachelor(?:'?s)?(?:\s+of\s+[a-z]+)?", "Bachelor's Degree", 3),
    (r"diploma", "Diploma", 2),
    (r"\bhsc\b|class\s*xii\b|12th|higher secondary|senior secondary", "Higher Secondary (Class XII)", 1),
    (r"\bssc\b|class\s*x\b|10th|secondary school|matriculation", "Secondary School (Class X)", 1),
]
LEVEL_NAMES = {5: "Doctorate", 4: "Master's Degree", 3: "Bachelor's Degree", 2: "Diploma", 1: "School"}
INSTITUTION = re.compile(r"(?i)\b(university|college|institute|iit|nit|iiit|school|academy|vidyalaya|polytechnic)\b")
SCORE = re.compile(r"(?i)(?:cgpa|gpa|sgpa|cpi)\s*[:\-]?\s*([0-9]+(?:\.[0-9]+)?\s*(?:/\s*[0-9]+(?:\.[0-9]+)?)?)"
                   r"|([0-9]{2}(?:\.[0-9]+)?\s*%)")
ROLE_WORDS = re.compile(r"(?i)\b(intern|engineer|developer|analyst|manager|scientist|consultant|lead|architect|"
                        r"designer|associate|trainee|researcher|programmer|administrator|specialist|executive|"
                        r"assistant|fellow|apprentice)\b")


@dataclass
class ResumeAgentResult:
    profile: dict[str, Any]
    text: str  # kept in memory only, for the legacy ATS analysis; never part of the profile
    validation: dict[str, Any]


class ResumeAgent:
    name = "resume_agent"

    # ---------------------------------------------------------------- public
    def run(self, content: bytes, filename: str) -> ResumeAgentResult:
        """Verify the file is a resume and extract its details. Raises InvalidDocumentError."""
        ext = filename.lower().rsplit(".", 1)[-1] if filename and "." in filename else ""
        if ext not in ALLOWED_EXTENSIONS:
            raise InvalidDocumentError(f"unsupported extension .{ext}")
        if not content:
            raise InvalidDocumentError("empty file")
        try:
            text = extract_text_from_bytes(content, filename)
            validation = validate_resume_text(text)
        except RuntimeError:
            raise  # a parsing library is missing: a server problem, not the student's file
        except ValueError as exc:
            raise InvalidDocumentError(str(exc)) from exc
        return ResumeAgentResult(self.extract(text, file_type=ext, validation=validation), text, validation)

    def extract(self, text: str, file_type: str = "", validation: dict | None = None) -> dict[str, Any]:
        text = text.replace("\r", "\n").replace(" ", " ")
        header, sections = self._split_sections(text)
        skills = self._skills(text, sections.get("skills", []))
        experience = self._experience(sections.get("experience", []))
        education = self._education(sections.get("education", []) or self._lines_with_degrees(text))
        levels = [e.pop("_level") for e in education]
        professional = [e for e in experience if not e["is_internship"]]
        internships = [e for e in experience if e["is_internship"]]

        profile = {
            "document_type": "resume",
            "candidate": self._candidate(header, text),
            "summary": self._paragraph(sections.get("summary", [])),
            "education": education,
            "highest_education": LEVEL_NAMES.get(max(levels)) if levels else None,
            "experience": experience,
            "total_experience_years": round(_months(professional) / 12, 1),
            "internship_experience_months": _months(internships),
            "skills": skills,
            "all_skills": [s for group in skills.values() for s in group],
            "soft_skills": [name for name, alias in SOFT_SKILLS.items() if _contains_any(text, alias)],
            "projects": self._projects(sections.get("projects", [])),
            "certifications": self._items(sections.get("certifications", [])),
            "achievements": self._items(sections.get("achievements", [])),
            "languages_known": self._split_list(sections.get("languages", [])),
            "agent": {
                "name": self.name,
                "version": AGENT_VERSION,
                "llm_tokens_used": 0,
                "file_type": file_type,
                "verified_resume": True,
                "verification_score": (validation or {}).get("score"),
                "sections_found": sorted(k for k in sections if k != "declaration"),
                "processed_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            },
        }
        profile["skills_brief"] = summarize_skills(profile)
        return profile

    # ---------------------------------------------------------------- sections
    @staticmethod
    def _heading(line: str) -> str | None:
        norm = re.sub(r"[^a-z&/ \-]", "", line.lower()).strip(" -:")
        norm = re.sub(r"\s+", " ", norm)
        if not norm or len(norm.split()) > 5:
            return None
        return _HEADING_LOOKUP.get(norm)

    def _split_sections(self, text: str) -> tuple[list[str], dict[str, list[str]]]:
        header: list[str] = []
        sections: dict[str, list[str]] = {}
        current = None
        for raw in text.splitlines():
            line = raw.strip()
            if not line:
                continue
            # "Skills: Python, SQL" — a heading with its content on the same line.
            inline = re.match(r"^([A-Za-z &/\-]{3,40}):\s*(.+)$", line)
            name = self._heading(line)
            if not name and inline:
                name = self._heading(inline.group(1))
                # "Languages: Python, SQL" inside Skills is a skill group, not a new section.
                if current == "skills" and name in {"languages", "skills", "activities"}:
                    name = None
            if name:
                current = name
                sections.setdefault(name, [])
                if inline and not self._heading(line):
                    sections[name].append(inline.group(2).strip())
                continue
            (sections[current] if current else header).append(line)
        return header, sections

    # ---------------------------------------------------------------- candidate
    def _candidate(self, header: list[str], text: str) -> dict[str, Any]:
        top = header or text.splitlines()[:6]
        email = EMAIL.search(text)
        phone = next((m.strip() for m in PHONE.findall(text) if len(re.sub(r"\D", "", m)) >= 10), None)

        name = None
        for line in top[:4]:
            if EMAIL.search(line) or URL.search(line) or re.search(r"\d", line):
                continue
            words = re.sub(r"[^A-Za-z.' ]", " ", line).split()
            if 1 <= len(words) <= 5 and not self._heading(line):
                name = " ".join(words)
                break
        if name and name.isupper():
            name = name.title()

        links: dict[str, Any] = {"linkedin": None, "github": None, "portfolio": None}
        for match in URL.findall(EMAIL.sub(" ", text)):
            low = match.lower()
            if EMAIL.search(match) or "@" in low:
                continue
            key = "linkedin" if "linkedin." in low else "github" if "github." in low else "portfolio"
            if key == "portfolio" and not re.match(r"(?i)https?://|www\.", match) and "/" not in match \
                    and not re.search(r"(?i)\.(?:vercel\.app|netlify\.app|github\.io)$", match):
                continue  # a bare "DeepLearning.AI" is a name, not a link
            if links[key] is None:
                links[key] = match.rstrip(".")

        location = None
        label = re.search(r"(?im)^\s*(?:location|address|city)\s*[:\-]\s*(.+)$", text)
        if label:
            location = label.group(1).strip()[:80]
        else:
            for line in top[:6]:
                if not (EMAIL.search(line) or PHONE.search(line)):
                    continue
                for part in re.split(r"[|•·]", line):
                    part = part.strip(" ,")
                    if not part or EMAIL.search(part) or PHONE.search(part) or URL.search(part):
                        continue
                    if re.fullmatch(r"[A-Za-z][A-Za-z .,\-]{1,50}", part) and part != name:
                        location = part
                        break
                if location:
                    break

        return {
            "name": name,
            "email": email.group(0) if email else None,
            "phone": phone,
            "location": location,
            "links": links,
        }

    # ---------------------------------------------------------------- education
    @staticmethod
    def _lines_with_degrees(text: str) -> list[str]:
        return [ln.strip() for ln in text.splitlines()
                if any(re.search(p, ln, re.I) for p, _, _ in DEGREES)][:4]

    def _education(self, lines: list[str]) -> list[dict[str, Any]]:
        entries: list[dict[str, Any]] = []
        for raw in lines:
            line = BULLET.sub("", raw).strip()
            degree = next(((canon, lvl, m) for p, canon, lvl in DEGREES
                           if (m := re.search(p, line, re.I))), None)
            if degree or not entries:
                entries.append({"degree": None, "specialization": None, "institution": None,
                                "duration": None, "score": None, "_level": 0})
            entry = entries[-1]
            if degree and entry["degree"] is None:
                canon, lvl, m = degree
                entry["degree"], entry["_level"] = canon, lvl
                if canon.endswith("Degree"):  # "Bachelor of Engineering" — keep the full title
                    entry["degree"] = re.sub(r"\s+", " ", m.group(0)).strip()
                tail = re.split(r"[,|(\n]|\s[-–]\s|\b(?:19|20)\d{2}", line[m.end():], maxsplit=1)[0]
                spec = re.sub(r"(?i)^\s*(?:in|of|-|–|:)\s*", "", tail).strip(" .-")
                if spec and not INSTITUTION.search(spec) and len(spec) <= 60:
                    entry["specialization"] = spec
            for part in re.split(r"[,|]|\s[-–]\s", line):
                if INSTITUTION.search(part) and not entry["institution"]:
                    entry["institution"] = re.sub(r"\s+", " ", part).strip(" .()")
            dr = DATE_RANGE.search(line)
            if dr and not entry["duration"]:
                entry["duration"] = re.sub(r"\s+", " ", dr.group(0)).strip()
            elif not entry["duration"] and (yr := SINGLE_YEAR.search(line)):
                entry["duration"] = yr.group(1)
            sc = SCORE.search(line)
            if sc and not entry["score"]:
                entry["score"] = re.sub(r"\s+", "", (sc.group(0) if sc.group(1) is None else f"CGPA {sc.group(1)}"))
                entry["score"] = entry["score"].replace("CGPA", "CGPA ")
        return [e for e in entries if e["degree"] or e["institution"]][:6]

    # ---------------------------------------------------------------- experience
    def _experience(self, lines: list[str]) -> list[dict[str, Any]]:
        entries: list[dict[str, Any]] = []
        for raw in lines:
            if BULLET.match(raw) and entries:
                entries[-1]["highlights"].append(BULLET.sub("", raw).strip())
                continue
            line = BULLET.sub("", raw).strip()
            dr = DATE_RANGE.search(line)
            rest = (line[:dr.start()] + line[dr.end():]) if dr else line
            rest = re.sub(r"\(\s*\)|[()]", " ", rest).strip(" ,|-–")
            if entries and not rest and dr and not entries[-1]["duration"]:
                entries[-1].update(_duration_fields(dr))  # dates on their own line
                continue
            if entries and not ROLE_WORDS.search(line) and not dr and entries[-1]["company"] is None:
                entries[-1]["company"] = rest  # company on the line after the role
                continue
            if entries and not ROLE_WORDS.search(line) and not dr:
                entries[-1]["highlights"].append(line)  # wrapped description line
                continue
            parts = [p.strip() for p in re.split(r"\s+at\s+|\s*@\s*|\s*,\s*|\s+\|\s+|\s+[-–]\s+", rest) if p.strip()]
            role, company = (parts + [None, None])[:2]
            if company and not ROLE_WORDS.search(role or "") and ROLE_WORDS.search(company):
                role, company = company, role
            entry = {"role": role, "company": company, "duration": None, "start": None, "end": None,
                     "duration_months": 0, "is_internship": bool(re.search(r"(?i)\bintern", line)),
                     "highlights": []}
            if dr:
                entry.update(_duration_fields(dr))
            entries.append(entry)
        for e in entries:
            e["highlights"] = e["highlights"][:6]
        return entries[:8]

    # ---------------------------------------------------------------- projects
    def _projects(self, lines: list[str]) -> list[dict[str, Any]]:
        projects: list[dict[str, Any]] = []
        for raw in lines:
            line = BULLET.sub("", raw).strip()
            # Bullets and long wrapped sentences describe the project above them.
            if projects and (BULLET.match(raw) or len(line.split()) > 12):
                projects[-1]["description"].append(line)
                continue
            m = re.match(r"^(.*?)(?:\s+[-–|:]\s+|\s*\()(.*)$", line)
            name, extra = (m.group(1), m.group(2).rstrip(") ")) if m else (line, "")
            project = {"name": name.strip()[:100], "technologies": [], "description": [], "_raw": line}
            if extra and not self._skill_names(extra):
                project["description"].append(extra)
            projects.append(project)
        for p in projects:
            p["technologies"] = self._skill_names(p.pop("_raw") + " " + " ".join(p["description"]))
            p["description"] = " ".join(p["description"])[:400] or None
        return projects[:8]

    # ---------------------------------------------------------------- skills
    def _skills(self, text: str, skill_lines: list[str]) -> dict[str, list[str]]:
        tokens = {t.lower() for t in self._split_list(skill_lines)}
        result: dict[str, list[str]] = {}
        known_aliases: set[str] = set()
        for category, entries in SKILL_CATALOG.items():
            found = []
            for canon, aliases in entries.items():
                known_aliases.update(aliases)
                for alias in aliases:
                    hit = alias in tokens if alias in STRICT_ALIASES else _contains_any(text, [alias])
                    if hit:
                        found.append(canon)
                        break
            result[category] = found
        result["other"] = [t for t in self._split_list(skill_lines)
                           if t.lower() not in known_aliases and len(t) <= 40
                           and not any(t.lower() in alias for alias in SOFT_SKILLS.values())][:15]
        return result

    @staticmethod
    def _skill_names(text: str) -> list[str]:
        """Canonical skills named in free text (project lines), skipping ambiguous short words."""
        names = []
        for entries in SKILL_CATALOG.values():
            for canon, aliases in entries.items():
                usable = [a for a in aliases if a not in STRICT_ALIASES or a in PROSE_SAFE_ALIASES]
                if usable and _contains_any(text, usable):
                    names.append(canon)
        return names[:12]

    # ---------------------------------------------------------------- helpers
    @staticmethod
    def _split_list(lines: list[str]) -> list[str]:
        out: list[str] = []
        for raw in lines:
            line = BULLET.sub("", raw)
            line = re.sub(r"^[A-Za-z &/\-]{2,30}:\s*", "", line)  # "Languages: ..." label
            line = re.sub(r"(?i)\bci\s*/\s*cd\b", "CI-CD", line)
            for token in re.split(r"[,|;•·/]|\s{2,}|\band\b", line):
                token = token.replace("CI-CD", "CI/CD")
                token = token.strip(" .-()")
                if token and token.lower() not in {t.lower() for t in out}:
                    out.append(token)
        return out

    @staticmethod
    def _items(lines: list[str]) -> list[str]:
        return [BULLET.sub("", ln).strip() for ln in lines if BULLET.sub("", ln).strip()][:10]

    @staticmethod
    def _paragraph(lines: list[str]) -> str | None:
        text = re.sub(r"\s+", " ", " ".join(BULLET.sub("", ln) for ln in lines)).strip()
        return text[:800] or None


def _contains_any(text: str, aliases: list[str]) -> bool:
    for alias in aliases:
        pattern = r"(?<![A-Za-z0-9])" + re.escape(alias) + r"(?![A-Za-z0-9+#])"
        if re.search(pattern, text, re.I):
            return True
    return False


def _month_of(token: str | None) -> int | None:
    return MONTHS.get(token[:3].lower()) if token else None


def _duration_fields(match: re.Match) -> dict[str, Any]:
    today = date.today()
    ey_raw = match.group("ey").lower()
    ongoing = not ey_raw.isdigit()
    end_year = today.year if ongoing else int(ey_raw)
    end_month = today.month if ongoing else (_month_of(match.group("em")) or 12)
    start_year = int(match.group("sy")) if match.group("sy") else end_year
    start_month = _month_of(match.group("sm")) or (1 if match.group("sy") else end_month)
    months = max(0, (end_year - start_year) * 12 + (end_month - start_month) + 1)
    return {
        "duration": re.sub(r"\s+", " ", match.group(0)).strip(),
        "start": f"{start_year}-{start_month:02d}",
        "end": "Present" if ongoing else f"{end_year}-{end_month:02d}",
        "duration_months": months,
    }


def _months(entries: list[dict[str, Any]]) -> int:
    """Total months across entries, counting overlapping periods once."""
    covered: set[tuple[int, int]] = set()
    for e in entries:
        if not e.get("start") or not e.get("duration_months"):
            continue
        y, m = map(int, e["start"].split("-"))
        for _ in range(e["duration_months"]):
            covered.add((y, m))
            y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return len(covered)


# --------------------------------------------------------------------------- skills summary
CATEGORY_LABELS = {
    "programming_languages": "Programming", "machine_learning": "Machine Learning",
    "generative_ai": "Generative AI", "vector_databases": "Vector Databases",
    "backend_development": "Backend", "frontend_development": "Frontend", "databases": "Databases",
    "cloud_and_deployment": "Cloud & Deployment", "tools": "Developer Tools",
    "core_computer_science": "CS Fundamentals",
}
LEVEL_RANK = {"Advanced": 3, "Intermediate": 2, "Beginner": 1}
MAX_BRIEF_SKILLS = 12


def _aliases_for(skill: str) -> list[str]:
    for entries in SKILL_CATALOG.values():
        if skill in entries:
            return [skill.lower()] + [a for a in entries[skill] if a not in STRICT_ALIASES or a in PROSE_SAFE_ALIASES]
    return [skill.lower()]


def _names(items: list[str], limit: int = 2) -> str:
    shown = ", ".join(items[:limit])
    return shown + (f" +{len(items) - limit} more" if len(items) > limit else "")


def skill_evidence(profile: dict[str, Any], skill: str) -> dict[str, Any]:
    """Where a skill shows up on the resume, and the level that evidence supports.

    Levels: Advanced = used at work AND in a project or certification;
    Intermediate = any one of those; Beginner = only listed.
    """
    aliases = _aliases_for(skill)
    jobs = [e for e in profile.get("experience") or []
            if _contains_any(" ".join([e.get("role") or ""] + (e.get("highlights") or [])), aliases)]
    used_in = [p["name"] for p in profile.get("projects") or [] if skill in (p.get("technologies") or [])]
    certs = [c for c in profile.get("certifications") or [] if _contains_any(c, aliases)]
    if jobs and (used_in or certs):
        level = "Advanced"
    elif jobs or used_in or certs:
        level = "Intermediate"
    else:
        level = "Beginner"
    return {"level": level, "jobs": jobs, "projects": used_in, "certifications": certs, "aliases": aliases}


def summarize_skills(profile: dict[str, Any]) -> dict[str, Any]:
    """Rule-based summary of the resume's skills: a level and a one-line brief per skill.

    Levels come from evidence on the resume:
      Advanced     - used at work AND backed by a project or certification
      Intermediate - used at work, in a project, or certified
      Beginner     - only listed
    """
    items = []
    for skill in profile.get("all_skills") or []:
        ev = skill_evidence(profile, skill)
        jobs, used_in, certs, level = ev["jobs"], ev["projects"], ev["certifications"], ev["level"]

        parts = []
        if jobs:
            job = jobs[0]
            where = f" at {job['company']}" if job.get("company") else ""
            parts.append(f"Used{where} as {job.get('role') or 'part of your work'}"
                         + (" (internship)" if job.get("is_internship") else ""))
        if used_in:
            label = "project" if len(used_in) == 1 else f"{len(used_in)} projects"
            parts.append(f"{'built' if parts else 'Built'} into {label}: {_names(used_in)}")
        if certs:
            parts.append(f"{'certified' if parts else 'Certified'}: {certs[0]}")
        brief = "; ".join(parts) + "." if parts else "Listed only. Add a project or work example that uses it."
        items.append({"skill": skill, "level": level, "brief": brief,
                      "evidence": len(jobs) + len(used_in) + len(certs)})

    items.sort(key=lambda i: (-LEVEL_RANK[i["level"]], -i["evidence"]))
    level_of = {i["skill"]: i["level"] for i in items}

    # Strongest areas: categories weighted by the level of each skill in them.
    weights = []
    for key, label in CATEGORY_LABELS.items():
        group = (profile.get("skills") or {}).get(key) or []
        if group:
            weights.append((sum(LEVEL_RANK[level_of.get(s, "Beginner")] for s in group), label))
    areas = [label for _, label in sorted(weights, key=lambda w: -w[0])[:3]]

    total = len(items)
    proven = sum(1 for i in items if i["level"] != "Beginner")
    years = profile.get("total_experience_years") or 0
    intern = profile.get("internship_experience_months") or 0
    if not total:
        overview = "No technical skills were found on your resume. Add a Skills section listing the tools you use."
    else:
        first = f"You have {total} technical skill{'s' if total != 1 else ''}" \
                + (f", strongest in {' and '.join(areas[:2])}." if areas else ".")
        backing = (f" {proven} of them {'is' if proven == 1 else 'are'} backed by work, projects or certifications."
                   if proven else " None are backed by a project or job yet, so add examples that show them.")
        if years:
            exp = f" You bring {years:g} year{'s' if years != 1 else ''} of professional experience."
        elif intern:
            exp = f" You have {intern} month{'s' if intern != 1 else ''} of internship experience."
        else:
            exp = " No work experience is listed yet, so your projects carry your profile."
        overview = first + backing + exp

    for i in items:
        i.pop("evidence")
    return {
        "source": "resume_agent",
        "overview": overview,
        "strongest_areas": areas,
        "skills": items[:MAX_BRIEF_SKILLS],
        "level_counts": {lvl: sum(1 for i in items if i["level"] == lvl) for lvl in LEVEL_RANK},
    }


resume_agent = ResumeAgent()
