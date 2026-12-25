# resume-website

Personal resume/portfolio site for **yashakleb.dev**, currently a "coming soon"
landing page ([src/index.html](src/index.html), [src/style.css](src/style.css))
hosted on [GitHub Pages](https://pages.github.com).

## Layout

- [src/](src) — the static site itself (HTML/CSS). `src/CNAME` pins the
  custom domain.
- [.github/workflows/deploy.yml](.github/workflows/deploy.yml) — builds and
  publishes [src/](src) to GitHub Pages on every push to `main` (enable
  Pages in the repo's Settings → Pages, source: **GitHub Actions**).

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
