"""Curated course catalog mapped to skill gaps (Coursera, Udemy, edX, etc.)."""
from typing import Any, Dict, List

COURSE_CATALOG: List[Dict[str, Any]] = [
    {
        "skills": ["python", "machine learning", "ml", "data science"],
        "title": "Machine Learning Specialization",
        "platform": "Coursera",
        "provider": "Stanford / DeepLearning.AI",
        "url": "https://www.coursera.org/specializations/machine-learning-introduction",
        "duration": "3 months",
        "level": "Intermediate",
        "certificate": True,
    },
    {
        "skills": ["python", "deep learning", "pytorch", "tensorflow"],
        "title": "Deep Learning Specialization",
        "platform": "Coursera",
        "provider": "DeepLearning.AI",
        "url": "https://www.coursera.org/specializations/deep-learning",
        "duration": "5 months",
        "level": "Advanced",
        "certificate": True,
    },
    {
        "skills": ["react", "javascript", "frontend", "web"],
        "title": "Full-Stack Web Development with React",
        "platform": "Coursera",
        "provider": "Meta",
        "url": "https://www.coursera.org/professional-certificates/meta-front-end-developer",
        "duration": "7 months",
        "level": "Beginner",
        "certificate": True,
    },
    {
        "skills": ["system design", "distributed", "scalability", "architecture"],
        "title": "System Design Interview – An Insider's Guide",
        "platform": "Udemy",
        "provider": "ByteByteGo",
        "url": "https://www.udemy.com/course/system-design-interviews/",
        "duration": "20 hours",
        "level": "Intermediate",
        "certificate": True,
    },
    {
        "skills": ["docker", "kubernetes", "devops", "ci/cd", "cloud"],
        "title": "Docker and Kubernetes: The Complete Guide",
        "platform": "Udemy",
        "provider": "Stephen Grider",
        "url": "https://www.udemy.com/course/docker-and-kubernetes-the-complete-guide/",
        "duration": "22 hours",
        "level": "Intermediate",
        "certificate": True,
    },
    {
        "skills": ["aws", "cloud", "cloud architecture"],
        "title": "AWS Certified Cloud Practitioner",
        "platform": "Coursera",
        "provider": "Amazon Web Services",
        "url": "https://www.coursera.org/professional-certificates/aws-cloud-solutions-architect",
        "duration": "4 months",
        "level": "Beginner",
        "certificate": True,
    },
    {
        "skills": ["sql", "postgresql", "database"],
        "title": "Databases and SQL for Data Science",
        "platform": "Coursera",
        "provider": "IBM",
        "url": "https://www.coursera.org/learn/sql-data-science",
        "duration": "5 weeks",
        "level": "Beginner",
        "certificate": True,
    },
    {
        "skills": ["data structures", "algorithms", "dsa", "problem solving", "coding"],
        "title": "JavaScript Algorithms and Data Structures",
        "platform": "freeCodeCamp",
        "provider": "freeCodeCamp",
        "url": "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/",
        "duration": "Self-paced",
        "level": "Intermediate",
        "certificate": True,
    },
    {
        "skills": ["communication", "interview", "soft skills"],
        "title": "Communication Skills for Engineers",
        "platform": "Coursera",
        "provider": "Rice University",
        "url": "https://www.coursera.org/learn/communication-skills-engineers",
        "duration": "4 weeks",
        "level": "Beginner",
        "certificate": True,
    },
    {
        "skills": ["fastapi", "python", "rest", "api"],
        "title": "REST APIs with FastAPI",
        "platform": "Udemy",
        "provider": "Various",
        "url": "https://www.udemy.com/courses/search/?q=fastapi",
        "duration": "10+ hours",
        "level": "Intermediate",
        "certificate": True,
    },
    {
        "skills": ["statistics", "statistical modeling"],
        "title": "Statistics with Python",
        "platform": "Coursera",
        "provider": "University of Michigan",
        "url": "https://www.coursera.org/specializations/statistics-with-python",
        "duration": "5 months",
        "level": "Intermediate",
        "certificate": True,
    },
    {
        "skills": ["mlops", "deployment", "model"],
        "title": "Machine Learning Engineering for Production (MLOps)",
        "platform": "Coursera",
        "provider": "DeepLearning.AI",
        "url": "https://www.coursera.org/specializations/machine-learning-engineering-for-production-mlops",
        "duration": "4 months",
        "level": "Advanced",
        "certificate": True,
    },
]


def _norm(s: str) -> str:
    return (s or "").strip().lower()


def recommend_courses_for_skill(skill_name: str, limit: int = 2) -> List[Dict[str, Any]]:
    key = _norm(skill_name)
    matches = []
    for course in COURSE_CATALOG:
        if any(key in sk or sk in key for sk in course["skills"]):
            matches.append(
                {
                    "id": f"course_{_norm(course['title'])[:24].replace(' ', '_')}",
                    "title": course["title"],
                    "platform": course["platform"],
                    "provider": course["provider"],
                    "url": course["url"],
                    "duration": course["duration"],
                    "level": course["level"],
                    "certificate": course["certificate"],
                    "skills_covered": course["skills"],
                }
            )
    if not matches:
        matches.append(
            {
                "id": "course_generic",
                "title": f"{skill_name} — Professional Certificate Path",
                "platform": "Coursera",
                "provider": "Coursera Plus",
                "url": f"https://www.coursera.org/search?query={skill_name.replace(' ', '%20')}",
                "duration": "Varies",
                "level": "Intermediate",
                "certificate": True,
                "skills_covered": [key],
            }
        )
    return matches[:limit]


def recommend_courses_for_gaps(skill_gaps: List[dict], limit_per_gap: int = 2) -> List[Dict[str, Any]]:
    grouped: List[Dict[str, Any]] = []
    for gap in skill_gaps:
        skill = gap.get("skill", "General")
        courses = recommend_courses_for_skill(skill, limit=limit_per_gap)
        grouped.append(
            {
                "gap_skill": skill,
                "severity": gap.get("severity", "moderate"),
                "gap_points": gap.get("gap", 0),
                "courses": courses,
            }
        )
    return grouped
