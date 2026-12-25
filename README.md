# resume-website

Personal portfolio site for **yashakleb.dev**, hosted on
[GitHub Pages](https://pages.github.com). Plain HTML, CSS and JavaScript with
no build step.

## Layout

- [src/](src) — the static site itself. `src/CNAME` pins the custom domain.
  - [index.html](src/index.html) — landing page: portrait and four specialities
  - [about.html](src/about.html) — About Me: proof for each speciality,
    experience, TechStack and education
  - [contact.html](src/contact.html) — LinkedIn and email
  - [style.css](src/style.css) and [script.js](src/script.js) — shared by every
    page. Keep them as the only CSS and JS files: the deploy workflow
    cache-busts those two names.
  - [images/](src/images) and [fonts/](src/fonts) — self-hosted, so the site
    makes no third-party requests
- [GLOSSARY.md](GLOSSARY.md) — the terms used in the site's content.
- [.github/workflows/deploy.yml](.github/workflows/deploy.yml) — builds and
  publishes [src/](src) to GitHub Pages on every push to `main` (enable
  Pages in the repo's Settings → Pages, source: **GitHub Actions**).

To preview the site locally, run `python3 -m http.server 8000 -d src` and open
<http://localhost:8000>.

## Changelog

[CHANGELOG.md](CHANGELOG.md) is updated as part of each PR. A `pre-push` hook
([scripts/update-changelog.sh](scripts/update-changelog.sh)) uses
[git-cliff](https://git-cliff.org) (configured in [cliff.toml](cliff.toml)) to
build it from `main` plus the PR title, under the next
[SemVer](https://semver.org) version (`feat:` bumps minor, `fix:` bumps patch).
If the file is out of date, the hook
rewrites it and stops the push so you can commit it and push again.

- Use [Conventional Commits](https://www.conventionalcommits.org) for PR titles
  (`feat:`, `fix:`, etc.). `chore|ci|docs|style|test` entries are left out.
- Before a PR exists, the branch's first commit subject stands in for the title.
- If you rename a PR, the changelog catches up on your next push.
- The file is regenerated each time, so manual edits are overwritten.
- After a merge, [release.yml](.github/workflows/release.yml) tags the newest
  version in the changelog and publishes a [GitHub Release](../../releases).

Install git-cliff with `brew install git-cliff`. The
[GitHub CLI](https://cli.github.com) is used to read the PR title.

## Security tooling

This repo enforces several automated checks via [pre-commit](https://pre-commit.com), configured in [.pre-commit-config.yaml](.pre-commit-config.yaml):

- **[gitleaks](https://github.com/gitleaks/gitleaks)** and **[TruffleHog](https://github.com/trufflesecurity/trufflehog)** — secret scanning (config: [.gitleaks.toml](.gitleaks.toml)).
- **[Semgrep](https://semgrep.dev)** — static analysis (SAST) using the free `p/security-audit` and `p/secrets` rulesets.
- **[Trivy](https://trivy.dev)** — filesystem/IaC/SCA scanning, failing on HIGH/CRITICAL findings.

These hooks are installed for **both** the `pre-commit` and `pre-push` git stages, so pushes are blocked just like commits if a check fails. After cloning, run:

```sh
pip install pre-commit
pre-commit install --hook-type pre-commit --hook-type pre-push
```
