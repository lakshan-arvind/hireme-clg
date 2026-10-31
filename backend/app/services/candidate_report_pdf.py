"""Candidate assessment report as a PDF (company / student / institution download)."""
from __future__ import annotations

from datetime import datetime, timezone
import base64
from io import BytesIO
from typing import Any, Iterable
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    Image,
    KeepTogether,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

INK = colors.HexColor("#0f172a")
MUTED = colors.HexColor("#64748b")
LINE = colors.HexColor("#e2e8f0")
BLUE = colors.HexColor("#2563eb")
GREEN = colors.HexColor("#059669")
ROSE = colors.HexColor("#e11d48")
AMBER = colors.HexColor("#d97706")
SOFT = colors.HexColor("#f8fafc")


def _styles() -> dict[str, ParagraphStyle]:
    base = getSampleStyleSheet()
    return {
        "title": ParagraphStyle("t", parent=base["Title"], fontName="Helvetica-Bold", fontSize=18,
                                textColor=INK, alignment=TA_LEFT, spaceAfter=2),
        "sub": ParagraphStyle("s", parent=base["Normal"], fontSize=9, textColor=MUTED, leading=12),
        "h2": ParagraphStyle("h2", parent=base["Heading2"], fontName="Helvetica-Bold", fontSize=11.5,
                             textColor=INK, spaceBefore=10, spaceAfter=4),
        "body": ParagraphStyle("b", parent=base["Normal"], fontSize=9.5, textColor=INK, leading=13.5),
        "small": ParagraphStyle("sm", parent=base["Normal"], fontSize=8.5, textColor=MUTED, leading=11.5),
        "cell": ParagraphStyle("c", parent=base["Normal"], fontSize=9, textColor=INK, leading=12),
        "cellb": ParagraphStyle("cb", parent=base["Normal"], fontName="Helvetica-Bold", fontSize=9,
                                textColor=INK, leading=12),
    }


def _p(text: Any, style: ParagraphStyle) -> Paragraph:
    return Paragraph(escape(str(text if text not in (None, "") else "—")).replace("\n", "<br/>"), style)


def _score_color(score: float | int, threshold: int = 65):
    try:
        score = float(score)
    except (TypeError, ValueError):
        return MUTED
    if score >= threshold:
        return GREEN
    if score >= threshold - 15:
        return AMBER
    return ROSE


def _bullets(items: Iterable[Any], style: ParagraphStyle) -> list:
    out = []
    for item in items:
        if isinstance(item, dict):
            text = item.get("area") or item.get("skill") or item.get("title") or ""
            extra = item.get("recommended_actions") or item.get("reason") or ""
            if isinstance(extra, list):
                extra = "; ".join(str(e) for e in extra)
            if extra:
                text = f"{text} — {extra}"
        else:
            text = item
        if str(text).strip():
            out.append(Paragraph("•&nbsp;&nbsp;" + escape(str(text)), style))
    return out


def _kv_table(rows: list[tuple[str, Any]], st: dict, col=(42 * mm, 128 * mm)) -> Table:
    data = [[_p(k, st["small"]), _p(v, st["cell"])] for k, v in rows]
    t = Table(data, colWidths=list(col))
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("LINEBELOW", (0, 0), (-1, -2), 0.4, LINE),
    ]))
    return t


def _snapshot_image(snap: Any):
    """Decode a data-URL snapshot into a reportlab Image (None if unreadable)."""
    src = snap.get("src") if isinstance(snap, dict) else snap
    if not isinstance(src, str) or not src.startswith("data:image/") or "," not in src:
        return None
    try:
        raw = base64.b64decode(src.split(",", 1)[1], validate=False)
        img = Image(BytesIO(raw))
        ratio = img.imageHeight / float(img.imageWidth or 1)
        img.drawWidth = 40 * mm
        img.drawHeight = 40 * mm * ratio
        return img
    except Exception:  # noqa: BLE001 - a bad image must not break the report
        return None


def build_candidate_report_pdf(app: dict, job: dict | None = None) -> bytes:
    """Render an application's profile, resume match and AI assessment results to PDF bytes."""
    st = _styles()
    profile = app.get("profile") or {}
    perf = app.get("performance_report") or {}
    resume = app.get("resume_analysis") or {}
    raw = app.get("resume_analysis_raw") or {}
    job = job or {}
    threshold = int(perf.get("eligibility_threshold") or 65)
    overall = perf.get("overall_score")
    completed = bool(app.get("assessment_completed"))
    eligible = bool(app.get("eligible"))

    buf = BytesIO()
    doc = SimpleDocTemplate(
        buf, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=16 * mm,
        title=f"HireMe candidate report - {profile.get('name', 'Candidate')}", author="HireMe AI",
    )
    story: list = []

    # Header -----------------------------------------------------------------
    story.append(Paragraph("HireMe · AI Candidate Report", st["title"]))
    generated = datetime.now(timezone.utc).strftime("%d %b %Y, %H:%M UTC")
    story.append(_p(
        f"{app.get('job_title') or job.get('title') or 'Role'} at "
        f"{app.get('company_name') or job.get('company_name') or 'Company'}  ·  Generated {generated}",
        st["sub"],
    ))
    story.append(Spacer(1, 4))
    story.append(HRFlowable(width="100%", thickness=1.2, color=BLUE, spaceAfter=8))

    # Verdict banner ---------------------------------------------------------
    if completed:
        verdict = "AI SHORTLISTED" if eligible else "NOT SHORTLISTED"
        vcolor = GREEN if eligible else ROSE
        score_txt = f"{overall}%" if overall is not None else "—"
    else:
        verdict, vcolor, score_txt = "ASSESSMENT PENDING", AMBER, "—"
    banner = Table(
        [[
            Paragraph(f"<font color='{vcolor.hexval()}'><b>{verdict}</b></font>", st["body"]),
            Paragraph(f"<b>Overall AI score:</b> {score_txt} &nbsp;&nbsp; <b>Threshold:</b> {threshold}%", st["body"]),
            Paragraph(f"<b>Stage:</b> {escape(str(app.get('stage') or 'Applied'))}", st["body"]),
        ]],
        colWidths=[48 * mm, 80 * mm, 46 * mm],
    )
    banner.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), SOFT),
        ("BOX", (0, 0), (-1, -1), 0.6, LINE),
        ("LINEBEFORE", (0, 0), (0, -1), 3, vcolor),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    story.append(banner)

    # Ended early by proctoring ---------------------------------------------
    termination = app.get("termination") or perf.get("termination")
    if termination:
        story.append(Paragraph("<font color='#e11d48'>Assessment ended early</font>", st["h2"]))
        story.append(_kv_table([
            ("Reason", termination.get("reason")),
            ("During", termination.get("step") or "assessment"),
            ("When", str(termination.get("at", ""))[:19].replace("T", " ")),
        ], st))
        violations = termination.get("violations") or []
        if violations:
            story.append(Spacer(1, 3))
            story.extend(_bullets(
                [f"{v.get('label') or v.get('type')} ({str(v.get('at', ''))[11:19]})" for v in violations], st["small"]
            ))
        images = []
        for snap in (termination.get("snapshots") or [])[:4]:
            img = _snapshot_image(snap)
            if img is not None:
                images.append([img, _p(str(snap.get("kind", "camera")).title() + " snapshot", st["small"])])
        if images:
            story.append(Spacer(1, 4))
            cells = [[cell[0] for cell in images], [cell[1] for cell in images]]
            grid = Table(cells, colWidths=[42 * mm] * len(images))
            grid.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 2)]))
            story.append(grid)

    # Candidate -------------------------------------------------------------
    story.append(Paragraph("Candidate", st["h2"]))
    story.append(_kv_table([
        ("Name", profile.get("name")),
        ("Email", profile.get("email")),
        ("Phone", profile.get("phone")),
        ("Institution", profile.get("institution_name") or profile.get("college")),
        ("Degree", profile.get("degree")),
        ("CGPA", profile.get("cgpa")),
        ("Career goal", profile.get("career_goal")),
        ("Declared skills", ", ".join(profile.get("technical_skills") or []) or None),
        ("Resume file", app.get("resume_filename")),
        ("Applied on", str(app.get("applied_at") or app.get("created_at") or "")[:10]),
    ], st))

    # Resume match ------------------------------------------------------------
    if resume or raw:
        story.append(Paragraph("Resume vs. job requirements", st["h2"]))
        rows = [
            ("Match", f"{resume.get('match_percentage', 0)}%  {resume.get('match_verdict', '')}".strip()),
            ("Matched skills", ", ".join(resume.get("matched_skills") or []) or None),
            ("Missing skills", ", ".join(resume.get("missing_skills") or []) or None),
            ("Skills found in resume",
             ", ".join((resume.get("resume_skills") or raw.get("skills") or raw.get("technical_skills") or [])[:25])
             or None),
        ]
        story.append(_kv_table(rows, st))
        if resume.get("ai_summary"):
            story.append(Spacer(1, 4))
            story.append(_p(resume["ai_summary"], st["body"]))

    # Assessment --------------------------------------------------------------
    story.append(Paragraph("AI assessment results", st["h2"]))
    if not completed:
        story.append(_p("The candidate has uploaded a resume but has not completed the AI assessment yet.", st["body"]))
    else:
        sections = perf.get("section_scores") or {}
        labels = [("mcq", "Technical quiz (MCQ)"), ("coding", "Coding sandbox"), ("interview", "AI voice interview")]
        data = [[_p("Section", st["cellb"]), _p("Score", st["cellb"]), _p("Status", st["cellb"])]]
        for key, label in labels:
            val = sections.get(key)
            status = "—" if val is None else ("Meets bar" if val >= threshold else "Below bar")
            data.append([_p(label, st["cell"]), _p(f"{val}%" if val is not None else "—", st["cell"]),
                         Paragraph(f"<font color='{_score_color(val, threshold).hexval()}'>{status}</font>",
                                   st["cell"])])
        data.append([_p("Overall (weighted)", st["cellb"]), _p(f"{overall}%", st["cellb"]),
                     Paragraph(f"<font color='{_score_color(overall, threshold).hexval()}'><b>"
                               f"{'Eligible' if eligible else 'Not eligible'}</b></font>", st["cell"])])
        t = Table(data, colWidths=[90 * mm, 30 * mm, 54 * mm])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), SOFT),
            ("LINEBELOW", (0, 0), (-1, -1), 0.4, LINE),
            ("BOX", (0, 0), (-1, -1), 0.6, LINE),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]))
        story.append(t)

        for key, title in (("performance_summary", "Summary"), ("recommendation", "Recommendation"),
                           ("ai_narrative", "AI evaluator notes")):
            if perf.get(key):
                story.append(Spacer(1, 5))
                story.append(Paragraph(f"<b>{title}.</b> " + escape(str(perf[key])), st["body"]))

        strengths = perf.get("strengths") or []
        improvements = perf.get("improvements") or []
        if strengths or improvements:
            story.append(Paragraph("Strengths & areas to improve", st["h2"]))
            story.extend(_bullets([f"Strength: {s}" for s in strengths], st["body"]))
            story.extend(_bullets(improvements[:10], st["body"]))

        interview = (perf.get("details") or {}).get("interview") or []
        if interview:
            story.append(Paragraph("Interview transcript (Aria Mitchell, AI interviewer)", st["h2"]))
            for i, turn in enumerate(interview, 1):
                if not isinstance(turn, dict):
                    continue
                block = [
                    Paragraph(f"<b>Q{i}.</b> " + escape(str(turn.get("question", ""))), st["body"]),
                    Paragraph("<b>Answer:</b> " + escape(str(turn.get("answer", "") or "—")), st["small"]),
                ]
                if turn.get("score") is not None:
                    block.append(Paragraph(
                        f"<font color='{_score_color(turn['score'], threshold).hexval()}'>Score {turn['score']}%</font>"
                        + (f" · {escape(str(turn.get('feedback')))}" if turn.get("feedback") else ""),
                        st["small"],
                    ))
                block.append(Spacer(1, 4))
                story.append(KeepTogether(block))

    # Timeline ---------------------------------------------------------------
    timeline = app.get("timeline") or []
    if timeline:
        story.append(Paragraph("Application timeline", st["h2"]))
        story.append(_kv_table([(t.get("date", ""), f"{t.get('status', '')} — {t.get('note', '')}")
                                for t in timeline if isinstance(t, dict)], st))

    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=0.5, color=LINE, spaceAfter=4))
    story.append(_p(f"Application ID {app.get('_id')}  ·  Scores are generated by HireMe AI and should be "
                    "used alongside human review.", st["small"]))

    doc.build(story)
    return buf.getvalue()
