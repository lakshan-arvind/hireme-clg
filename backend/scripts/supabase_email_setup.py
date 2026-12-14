"""Make Supabase Auth email a 6-digit code (never a link), sent through your own SMTP account.

Supabase's stock "Confirm signup", "Magic Link" and "Reset Password" emails contain a sign-in LINK.
Which template Supabase picks depends on the address (a brand-new one gets "Confirm signup", one that
already tried gets "Magic Link", a forgotten password gets "Reset Password"), so all three must show
{{ .Token }}. This script sets them, the code length, and the SMTP sender in one go, through the
Supabase Management API.

Needs, in backend/.env (or the environment):
  SUPABASE_URL                 https://<project-ref>.supabase.co
  SUPABASE_ACCESS_TOKEN        personal access token: supabase.com/dashboard/account/tokens
                               (only this script uses it; the API server never does)
  SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASSWORD / SMTP_FROM   (optional: also sets Supabase's SMTP)

Run from the backend folder:
  python scripts/supabase_email_setup.py --check   # show what Supabase sends now, change nothing
  python scripts/supabase_email_setup.py           # apply
"""
from __future__ import annotations

import os
import re
import sys
from email.utils import parseaddr
from pathlib import Path

import httpx
from dotenv import dotenv_values

API = "https://api.supabase.com/v1/projects/{ref}/config/auth"
CODE_LENGTH = 6
CODE_MINUTES = 10

# Plain, link-free and image-free: what mail filters trust most for one-time codes.
_BODY = """<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;color:#1f2937">
  <p style="font-size:16px">Hello,</p>
  <p style="font-size:16px">{intro}</p>
  <p style="font-size:32px;font-weight:bold;letter-spacing:6px;margin:24px 0">{{{{ .Token }}}}</p>
  <p style="font-size:14px;color:#4b5563">The code works for {minutes} minutes. Do not share it with anyone.
  If you did not ask for it, you can ignore this email.</p>
  <p style="font-size:14px;color:#4b5563">HireMe team</p>
</div>"""

SIGNUP_INTRO = "Welcome to HireMe! Enter this code on the sign-up page to verify your email:"
RESET_INTRO = "We received a request to reset your HireMe password. Enter this code on the sign-in page:"

TEMPLATES = {
    # new address
    "confirmation": ("{{ .Token }} is your HireMe verification code", SIGNUP_INTRO),
    # address Supabase has seen before (e.g. a sign-up that was not finished)
    "magic_link": ("{{ .Token }} is your HireMe verification code", SIGNUP_INTRO),
    # forgot password
    "recovery": ("{{ .Token }} is your HireMe password reset code", RESET_INTRO),
}


def _settings() -> dict:
    env_file = Path(__file__).resolve().parents[1] / ".env"
    values = {k: v for k, v in dotenv_values(env_file).items() if v is not None} if env_file.exists() else {}
    values.update({k: v for k, v in os.environ.items() if k.startswith(("SUPABASE_", "SMTP_"))})
    return values


def _project_ref(url: str) -> str:
    match = re.match(r"https://([a-z0-9]+)\.supabase\.co", (url or "").strip())
    if not match:
        sys.exit("SUPABASE_URL must look like https://<project-ref>.supabase.co")
    return match.group(1)


def _desired(values: dict) -> dict:
    body: dict = {"mailer_otp_length": CODE_LENGTH, "mailer_otp_exp": CODE_MINUTES * 60}
    for kind, (subject, intro) in TEMPLATES.items():
        body[f"mailer_subjects_{kind}"] = subject
        body[f"mailer_templates_{kind}_content"] = _BODY.format(intro=intro, minutes=CODE_MINUTES)
    if values.get("SMTP_HOST", "").strip():
        user = values.get("SMTP_USER", "").strip()
        name, sender = parseaddr(values.get("SMTP_FROM", "") or user)
        body.update({
            "smtp_host": values["SMTP_HOST"].strip(),
            "smtp_port": str(values.get("SMTP_PORT") or "587").strip(),
            "smtp_user": user,
            "smtp_pass": values.get("SMTP_PASSWORD", "").replace(" ", ""),
            # Gmail rewrites or rejects a From address that is not the account itself.
            "smtp_admin_email": sender or user,
            "smtp_sender_name": name or "HireMe",
        })
    return body


def _report(config: dict) -> bool:
    ok = True
    for kind in TEMPLATES:
        content = config.get(f"mailer_templates_{kind}_content") or ""
        has_code = "{{ .Token }}" in content or "{{.Token}}" in content
        has_link = "ConfirmationURL" in content or "TokenHash" in content or "SiteURL" in content
        state = "code" if has_code and not has_link else ("code + LINK" if has_code else "LINK only (stock template)" if content else "stock template (LINK)")
        ok &= has_code and not has_link
        print(f"  {kind:13s} -> {state}")
    print(f"  code length    -> {config.get('mailer_otp_length')}")
    ok &= config.get("mailer_otp_length") == CODE_LENGTH
    smtp = config.get("smtp_host")
    print(f"  sender         -> {'SMTP ' + smtp + ' as ' + str(config.get('smtp_admin_email')) if smtp else 'Supabase built-in mailer (a few emails per hour)'}")
    return ok


def main() -> None:
    values = _settings()
    token = values.get("SUPABASE_ACCESS_TOKEN", "").strip()
    if not token:
        sys.exit("Set SUPABASE_ACCESS_TOKEN in backend/.env (create one at supabase.com/dashboard/account/tokens).")
    url = API.format(ref=_project_ref(values.get("SUPABASE_URL", "")))
    headers = {"Authorization": f"Bearer {token}"}

    current = httpx.get(url, headers=headers, timeout=30)
    if current.status_code != 200:
        sys.exit(f"Supabase refused ({current.status_code}): {current.text[:300]}")
    print("Supabase emails now:")
    good = _report(current.json())
    if "--check" in sys.argv:
        sys.exit(0 if good else 1)

    applied = httpx.patch(url, headers=headers, json=_desired(values), timeout=30)
    if applied.status_code >= 300:
        sys.exit(f"Supabase refused the update ({applied.status_code}): {applied.text[:300]}")
    print("\nUpdated. Supabase emails from now on:")
    if not _report(httpx.get(url, headers=headers, timeout=30).json()):
        sys.exit("Something did not take: check the lines above.")
    print("\nDone. On Render set SUPABASE_EMAIL_TEMPLATES_HAVE_CODE=true so the API uses Supabase to send.")


if __name__ == "__main__":
    main()
