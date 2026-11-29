# Private price collection — TZ TEAM
The public calculator is intentionally unchanged. The form starts with 35 editable bilingual entries (laminate and vinyl separated for rate collection). Bathroom waterproofing and finishing formulas must be reviewed before applying real rates. No automatic public price changes.

## Deploy
The standalone form is price-form.html at the site root. It posts to https://tz-team-prices.andrijsarzovskij.workers.dev/api/prices. No link is added to the public navigation. Noindex is not authentication. Anyone with the page URL can see the blank form; only the submission code can write and only the separate admin code can read history.

1. Create a separate Cloudflare Worker named tz-team-prices (do not replace the website Worker). Deploy server/price-worker.js as its ES module.
2. Create a D1 database, bind it to the Worker as DB, and run the SQL in server/price-schema.sql.
3. Optionally add a Workers rate limiting binding named RATE_LIMITER (e.g. 20 requests per 60 seconds per IP).
4. Set SUBMIT_CODE and ADMIN_CODE as separate Worker secrets, each a different randomly generated value with at least 24 characters. Never put these in the repository or source. Use password manager-generated random codes.
5. Confirm the Worker URL matches the API constant in the HTML, and the website origin is in the Worker allowlist. Adjust only if necessary.
6. Test unauthorized writes/reads, one valid submission, invalid values, partial submission, admin history, mobile copy and local draft. Rotate the submission code after the pricing collection if needed.

## Links
Ivan: /price-form.html (send code separately, or append #code=URL_ENCODED_CODE to prefill; fragment is removed on page load).
Owner: /price-form.html?mode=admin (enter admin code separately).

Schema 2 supports up to 20 bilingual categories and 150 bilingual jobs, units, per-job notes, and explicit blank/skip values. The existing D1 table requires no migration. Rate limiting is optional; long separate random codes are mandatory. Every successful POST creates an immutable history entry. The latest 100 are listed in the admin view. Empty entries are explicitly blank, skipped items explicitly marked. Copy fallback is available without a server. Until the Worker is deployed, the form cannot save to the server and reports that fact. Browser drafts are local only.
