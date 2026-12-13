"""Backend for the Playwright suite: local JSON store in a throwaway folder, no Supabase, no paid LLM,
SMTP off (sign-up / reset codes come back as dev_code), plus the test accounts in tests/fixture_users.py.

    python tests/e2e_server.py [--port 8000] [--data-dir PATH]
"""
import argparse
import asyncio
import os
import sys
import tempfile
from pathlib import Path

BACKEND = Path(__file__).resolve().parent.parent


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--data-dir", default="")
    args = parser.parse_args()
    data_dir = Path(args.data_dir or tempfile.mkdtemp(prefix="hireme-e2e-"))
    data_dir.mkdir(parents=True, exist_ok=True)
    os.environ.update({
        "SUPABASE_URL": "", "SUPABASE_SERVICE_ROLE_KEY": "", "OPENAI_API_KEY": "", "SMTP_HOST": "",
        "ENVIRONMENT": "development", "EXPOSE_SIGNIN_CODES": "true", "HIREME_DATA_DIR": str(data_dir / "data_store"),
        "RESUME_UPLOAD_DIR": str(data_dir / "uploads"),
    })
    sys.path[:0] = [str(BACKEND), str(BACKEND / "tests")]
    os.chdir(BACKEND)

    import uvicorn
    from fixture_users import create_test_users
    from main import app

    asyncio.run(create_test_users())
    uvicorn.run(app, host="127.0.0.1", port=args.port, timeout_keep_alive=75)


if __name__ == "__main__":
    main()
