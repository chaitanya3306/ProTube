# Security Policy

ProTube runs 100% locally in your browser without developer-operated servers, accounts, or telemetry. Because the extension runs on `youtube.com` pages and ships a `MAIN`-world pruning script alongside `chrome.storage` settings, we take security issues seriously.

---

## Supported Versions

| Version | Supported |
| --- | --- |
| `2.2.x` (Latest) | Yes |
| `< 2.2.0` | No — please update to the latest release |

---

## Reporting a Vulnerability Privately

**Please do not open a public GitHub issue for security vulnerabilities.**

Instead, report vulnerabilities privately through **GitHub Security Advisories**:

1. Go to **[Report a vulnerability on GitHub](https://github.com/chaitanya3306/ProTube/security/advisories/new)**.
2. Include:
   - Affected ProTube version and browser (for example, Chrome 132 or Firefox 140).
   - A clear description of the issue and potential impact (for example, cross-site scripting in options/content rendering, privilege escalation across the `MAIN` ↔ `ISOLATED` message bridge, or unintended network rule behavior).
   - Minimal steps to reproduce the issue.
   - *(Never share personal YouTube or OpenAI API keys in your report.)*

We aim to acknowledge reports within **5 business days** and coordinate a fix before public disclosure.
