# GitHub Repository Settings Checklist (Maintainer UI Tasks)

These settings live in the GitHub web interface (`Settings` tab of `chaitanya3306/ProTube`) and cannot be committed as repo files. Complete them once on GitHub:

---

## 1. Repository Details (About panel → Gear icon ⚙️)

- **Description (copy-paste):**
  ```text
  A focused, clickbait-free, ad-free YouTube extension for Chrome, Edge & Firefox. 100% local, zero telemetry.
  ```
- **Website:**
  Leave blank until a landing page exists, or link to the latest release / User Guide (`https://github.com/chaitanya3306/ProTube#readme`).
- **Topics (add 8–12):**
  `youtube`, `chrome-extension`, `firefox-addon`, `edge-extension`, `manifest-v3`, `productivity`, `adblock`, `clickbait-filter`, `focus`, `privacy`, `vanilla-javascript`, `open-source`

---

## 2. Social Preview Image

- Go to **Settings → General → Social preview → Edit → Upload an image...**
- Upload a **`1280×640` PNG** showing the ProTube icon, tagline (*"Focused, clickbait-free, ad-free YouTube"*), and a clean Focus Feed preview with an opaque background so link previews look crisp on GitHub, X, Discord, and Reddit.

---

## 3. Community & Security Features (Settings → General)

- [ ] **Enable GitHub Discussions** (under **Features → Discussions**): gives non-technical users a friendly place to ask questions or share topic packs without cluttering bug Issues.
- [ ] **Enable Private Vulnerability Reporting** (under **Code security and analysis → Private vulnerability reporting**): required so the link in [SECURITY.md](../SECURITY.md) works for reporters.
- [ ] **Enable Dependabot / Secret scanning** (if offered on public repos) to catch accidental key commits.

---

## 4. Profile & Releases

- [ ] **Pin the repository** to your GitHub profile (`Customize your pins` on your profile page).
- [ ] **Mark the newest release as "Latest":** Go to **Releases → Edit** on `v2.2.0` (once tagged/published), confirm both `protube-v2.2.0-store.zip` and `protube-v2.2.0-firefox.zip` are attached, and check **Set as the latest release**.
- [ ] **Release notes format:** When publishing releases, include a plain-English *"What's new"* summary at the top and link to [docs/INSTALL.md](INSTALL.md) so new visitors know which `.zip` to download.
