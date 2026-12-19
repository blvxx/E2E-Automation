# Security Policy

Report suspected vulnerabilities privately through GitHub's security reporting feature when enabled. Do not post exploit details, tokens, cookies, personal data or production credentials in public issues.

Security boundaries:
- Both applications are frontend-only demos; do not introduce backend, authentication or external persistence without explicit design approval.
- Render user-supplied content as text, not executable HTML.
- Treat browser localStorage as untrusted input and validate shape, size and identifiers.
- Keep the local static server GET/HEAD-only and path-traversal-safe.
- Use synthetic users and tasks only.
