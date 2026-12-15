# Brandhive Group Site — Agent Standing Rules

1. **Static Site & Intake Architecture:** `brandhivegroup-site` hosts static public HTML/CSS/JS for `brandhivegroup.com` and posts structured buyer/supplier intake forms to `https://intake.brandhivegroup.com/api/v1/intake/*` (served by `tender-rules`).
2. **Email Trail Continuity Rule (Enforced in CI via `scripts/verify-email-thread-continuity.mjs`):**
   - Relevant emails MUST stay on their relevant email trails (`threadId`, RFC 5322 `Message-ID`, `In-Reply-To`, `References`, and canonical `Re: <root subject>`).
   - Agents and services MUST NEVER start new disconnected email threads for conversations that are progressing.
   - This static repository must never embed direct unthreaded email-sending calls (`api.resend.com`, `gmail.googleapis.com/.../messages/send`, SMTP, or SendGrid); all Brandhive outbound email flows go through the thread-continuity-enforced mailers in `tender-rules`.
