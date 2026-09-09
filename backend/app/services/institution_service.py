from typing import Optional


def profile_matches_institution(profile: dict, institution_name: str, institution_id: str = "") -> bool:
    """Match student profile to institution portal using id or institution_name/college."""
    if institution_id and profile.get("institution_id") == institution_id:
        return True
    if not institution_name:
        return True
    inst_lower = institution_name.lower().strip()
    fields = [
        profile.get("institution_name", ""),
        profile.get("college", ""),
    ]
    for value in fields:
        if not value:
            continue
        val_lower = value.lower().strip()
        if inst_lower in val_lower or val_lower in inst_lower:
            return True
    return False


def student_matches_institution(student_doc: dict, institution_user: dict) -> bool:
    """Match a student user record to the logged-in institution account."""
    inst_id = institution_user.get("id", "")
    inst_name = institution_user.get("institution", "")

    if inst_id and student_doc.get("institution_id") == inst_id:
        return True

    return profile_matches_institution(
        {
            "institution_name": student_doc.get("institution_name") or student_doc.get("college", ""),
            "college": student_doc.get("college", ""),
            "institution_id": student_doc.get("institution_id", ""),
        },
        inst_name,
        inst_id,
    )


def resolve_institution_name(profile: dict) -> str:
    return (profile.get("institution_name") or profile.get("college") or "").strip()


def _extract_department(degree: str) -> str:
    if not degree:
        return "General"
    parts = degree.replace("B.Tech", "").replace("B.E.", "").replace("M.Tech", "").strip()
    return parts.strip(" -") or "General"


def _readiness_from_score(score: int) -> str:
    if score >= 80:
        return "Ready"
    if score >= 65:
        return "Nearly Ready"
    if score >= 45:
        return "Needs Improvement"
    return "Not Ready"


async def serialize_institution_student(db, student_doc: dict) -> dict:
    student_id = str(student_doc.get("_id", student_doc.get("id", "")))
    apps = await db.applications.find({"student_id": student_id}).to_list(200)

    assessed_apps = [a for a in apps if a.get("assessment_completed")]
    assessed = bool(assessed_apps)
    placed = any(a.get("stage") == "Placed" for a in apps)
    shortlisted = any(
        a.get("stage") == "Shortlisted" or (a.get("submitted") and a.get("eligible"))
        for a in apps
    )
    submitted = any(a.get("submitted") for a in apps)

    scores = [
        a.get("performance_report", {}).get("overall_score", 0)
        for a in assessed_apps
        if a.get("performance_report", {}).get("overall_score")
    ]
    avg_score = round(sum(scores) / len(scores)) if scores else int(student_doc.get("profileCompleteness", 0) or 0)

    if assessed and not scores:
        avg_score = max(avg_score, 50)

    return {
        "id": student_id,
        "name": student_doc.get("name", ""),
        "email": student_doc.get("email", ""),
        "rollNo": student_doc.get("rollNo") or student_id[-6:].upper(),
        "department": _extract_department(student_doc.get("degree", "")),
        "year": student_doc.get("year", "N/A"),
        "skills": student_doc.get("skills", []) or [],
        "skillScore": avg_score,
        "assessmentStatus": "Completed" if assessed else ("Partial" if apps else "Not Started"),
        "placementReadiness": _readiness_from_score(avg_score),
        "internshipStatus": "Not Applied",
        "placementStatus": "Placed" if placed else ("In Pipeline" if shortlisted or submitted else "Not Applied"),
        "cgpa": student_doc.get("cgpa", ""),
        "degree": student_doc.get("degree", ""),
        "college": student_doc.get("college", ""),
        "profileCompleteness": student_doc.get("profileCompleteness", 0),
        "applicationsCount": len(apps),
        "assessedCount": len(assessed_apps),
    }


async def notify_matched_institutions(db, profile: dict, title: str, message: str, category: str, metadata: dict):
    from app.services.notification_service import create_notification

    institution_users = await db.users.find({"role": "institution"}).to_list(50)
    for inst_user in institution_users:
        inst_name = inst_user.get("institution", "")
        inst_id = str(inst_user["_id"])
        if profile_matches_institution(profile, inst_name, inst_id):
            await create_notification(
                inst_id,
                title,
                message,
                category,
                metadata,
            )
