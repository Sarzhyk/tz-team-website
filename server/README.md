# Optional server for estimate attachments
The website currently runs in local/manual email mode. The attachment selector never uploads files in that mode; it lists names in the draft and asks the customer to attach the actual files in their email app. No secrets are stored in GitHub.

To enable automatic submission, deploy lead-worker.js as a **separate** Cloudflare Worker, not as a replacement for the static site. Configure:
- RESEND_API_KEY and TURNSTILE_SECRET as Worker secrets.
- MAIL_FROM as a verified sender at Resend, ALLOWED_ORIGINS as exact comma-separated site origins (no trailing slashes).
- RATE_LIMITER as a native Workers rate limiting binding (e.g. 5 requests / 60 seconds per IP).
- Create the Turnstile widget for the actual site hostnames. The server checks the hostname and action estimate.
- Confirm sender/recipient, provider data-processing terms, privacy notice and retention with company before processing real customer data.
- Test using non-personal dummy files, invalid MIME/signature, limits, failed captcha, duplicate submission and error handling. File signature checks are not malware scanning; treat received files as untrusted.
- Only after testing, fill tz-lead-endpoint with the HTTPS Worker URL ending /api/estimate and tz-turnstile-sitekey with the public widget key in index.html. The page then sends files via multipart and keeps keys secret. Update privacy copy and remove test-only statements before launch.
- Current staging noindex remains deliberate until the final domain, pricing and privacy policy are ready.
