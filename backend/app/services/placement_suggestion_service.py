from datetime import datetime, timezone
from io import BytesIO
from typing import Optional

from docx import Document

from app.services.ai_assessment_service import generate_ai_performance_narrative
from app.services.llm_service import call_llm


def _collect_missing_skills(app: dict, job: Optional[dict]) -> list:
    resume_analysis = app.get("resume_analysis", {})
    missing = resume_analysis.get("missing_skills", [])
    if missing:
        return missing
    if job:
        required = job.get("required_skills", [])
        profile_skills = {s.lower() for s in app.get("profile", {}).get("technical_skills", [])}
        return [s for s in required if s.lower() not in profile_skills]
    return []


def _build_recommendations(missing_skills: list, improvements: list, overall_score: int) -> list:
    recs = []
    for skill in missing_skills[:5]:
        recs.append(f"Complete structured training in {skill} with hands-on projects.")
    for item in improvements[:3]:
        recs.append(item)
    if overall_score < 65:
        recs.append("Retake mock assessments weekly until you consistently score above 65%.")
    recs.append("Schedule a mentorship session with your institution placement cell for interview prep.")
    return recs[:8]


async def build_suggestion_report(app: dict, performance_report: dict, job: Optional[dict] = None) -> dict:
    profile = app.get("profile", {})
    missing_skills = _collect_missing_skills(app, job)
    improvements = performance_report.get("improvements", [])
    overall = performance_report.get("overall_score", 0)
    recommendations = _build_recommendations(missing_skills, improvements, overall)

    narrative = performance_report.get("ai_narrative") or await generate_ai_performance_narrative(
        performance_report,
        app.get("job_title", "Role"),
        profile.get("name", "Student"),
    )

    report_text = _format_report_text(
        student_name=profile.get("name", "Student"),
        institution_name=profile.get("institution_name") or profile.get("college", ""),
        company=app.get("company_name", ""),
        job_title=app.get("job_title", ""),
        overall_score=overall,
        missing_skills=missing_skills,
        improvements=improvements,
        recommendations=recommendations,
        narrative=narrative,
        shortlisted=False,
    )
    llm_report = await call_llm(
        f"Write a detailed placement coaching report for {profile.get('name')} who scored {overall}% "
        f"and was not shortlisted for {app.get('job_title')} at {app.get('company_name')}. "
        f"Missing skills: {', '.join(missing_skills)}. "
        f"Include actionable 30-day improvement plan. Use professional tone.",
        max_tokens=1500,
    )
    if llm_report:
        report_text = f"{report_text}\n\n--- AI Detailed Coaching Report ---\n\n{llm_report}"

    return {
        "report_type": "suggestion",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "student_name": profile.get("name", ""),
        "institution_name": profile.get("institution_name") or profile.get("college", ""),
        "company": app.get("company_name", ""),
        "job_title": app.get("job_title", ""),
        "overall_score": overall,
        "missing_skills": missing_skills,
        "improvements": improvements,
        "recommendations": recommendations,
        "ai_narrative": narrative,
        "report_text": report_text,
        "shortlisted": False,
    }


def build_congratulations_report(app: dict, performance_report: dict) -> dict:
    profile = app.get("profile", {})
    overall = performance_report.get("overall_score", 0)
    report_text = _format_report_text(
        student_name=profile.get("name", "Student"),
        institution_name=profile.get("institution_name") or profile.get("college", ""),
        company=app.get("company_name", ""),
        job_title=app.get("job_title", ""),
        overall_score=overall,
        missing_skills=[],
        improvements=[],
        recommendations=[
            "Prepare for the next interview round with company-specific research.",
            "Review your project portfolio and be ready to discuss technical depth.",
            "Coordinate with your institution placement office for interview scheduling support.",
        ],
        narrative=performance_report.get("ai_narrative", ""),
        shortlisted=True,
    )
    return {
        "report_type": "congratulations",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "student_name": profile.get("name", ""),
        "institution_name": profile.get("institution_name") or profile.get("college", ""),
        "company": app.get("company_name", ""),
        "job_title": app.get("job_title", ""),
        "overall_score": overall,
        "report_text": report_text,
        "shortlisted": True,
    }


def _format_report_text(
    student_name: str,
    institution_name: str,
    company: str,
    job_title: str,
    overall_score: int,
    missing_skills: list,
    improvements: list,
    recommendations: list,
    narrative: str,
    shortlisted: bool,
) -> str:
    lines = [
        "HireMe AI Placement Report",
        "=" * 40,
        f"Generated: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}",
        "",
        f"Student: {student_name}",
        f"Institution: {institution_name}",
        f"Company Approached: {company}",
        f"Role: {job_title}",
        f"AI Assessment Score: {overall_score}%",
        f"Status: {'SHORTLISTED' if shortlisted else 'NOT SHORTLISTED'}",
        "",
    ]
    if shortlisted:
        lines.extend([
            "Congratulations! You have been shortlisted based on your performance report.",
            "",
            "Performance Summary:",
            narrative or "Strong performance across assessment sections.",
            "",
            "Next Steps:",
        ])
        for i, rec in enumerate(recommendations, 1):
            lines.append(f"  {i}. {rec}")
    else:
        lines.extend([
            "Skill Gaps Identified:",
        ])
        if missing_skills:
            for sk in missing_skills:
                lines.append(f"  - {sk}")
        else:
            lines.append("  - Review role-specific technical requirements")
        lines.extend([
            "",
            "Areas to Improve:",
        ])
        for imp in improvements:
            lines.append(f"  - {imp}")
        lines.extend([
            "",
            "AI Performance Narrative:",
            narrative or "Focus on strengthening core skills before reapplying.",
            "",
            "Institution Recommendations:",
        ])
        for i, rec in enumerate(recommendations, 1):
            lines.append(f"  {i}. {rec}")
    lines.append("")
    lines.append("— HireMe Placement Intelligence")
    return "\n".join(lines)


def generate_report_docx(report: dict) -> bytes:
    doc = Document()
    doc.add_heading("HireMe AI Placement Report", 0)
    doc.add_paragraph(f"Report Type: {report.get('report_type', 'suggestion').title()}")
    doc.add_paragraph(f"Student: {report.get('student_name', '')}")
    doc.add_paragraph(f"Institution: {report.get('institution_name', '')}")
    doc.add_paragraph(f"Company: {report.get('company', '')}")
    doc.add_paragraph(f"Role: {report.get('job_title', '')}")
    doc.add_paragraph(f"Score: {report.get('overall_score', 0)}%")
    doc.add_paragraph(f"Status: {'Shortlisted' if report.get('shortlisted') else 'Not Shortlisted'}")
    doc.add_paragraph("")
    doc.add_heading("Report", level=1)
    doc.add_paragraph(report.get("report_text", ""))
    if report.get("missing_skills"):
        doc.add_heading("Missing Skills", level=2)
        for sk in report["missing_skills"]:
            doc.add_paragraph(sk, style="List Bullet")
    if report.get("recommendations"):
        doc.add_heading("Recommendations", level=2)
        for rec in report["recommendations"]:
            doc.add_paragraph(rec, style="List Number")
    buffer = BytesIO()
    doc.save(buffer)
    return buffer.getvalue()
