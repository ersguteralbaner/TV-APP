# 1.9.2 – mobile QR form fix

1.9.1 returned an empty body after its header on rejected Origin, content type or GET /unlock. A no-referrer form navigation can send Origin: null. 1.9.2 uses same-origin referrer policy, explicit session CSRF token, LAN Host validation, and permits null/absent Origin only with the token for POST. All known rejection paths show a message. GET /unlock and /submit restore the appropriate screen. PIN and cookie checks remain required. No change to native pairing service or other app functions.

Node HTTP integration tests pass; actual mobile Chromium navigation is blocked by the test environment (ERR_BLOCKED_BY_ADMINISTRATOR). LG/phone retest required. HTTP only, trusted LAN.
