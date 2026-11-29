# Temporary price collection
Public, unauthenticated one-time form and API by owner request. Anyone can submit or read prices while enabled; origin checks are not authentication. Do not collect confidential information. Disable Worker and remove form after collection; retain code in Git history. Public calculator unchanged.
Deploy server/price-worker.js in existing tz-team-prices Worker, DB binding to existing D1, optional RATE_LIMITER. No secrets required. Test save and read before sharing.
Form: /price-form.html ; history: /price-form.html?mode=admin .
