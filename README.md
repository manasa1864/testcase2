# aegis-fixable 🔧

**24 bugs across 3 workflow files.**
Every bug is a semantic GitHub Actions failure — syntactically valid YAML that breaks at runtime.
All 24 are within the fixing capability of the updated AEGIS rule-based system.

---

## Why this test case exists

This repo tests the **new AEGIS fixers** added in the code fix prompt.
Unlike the nightmare test case (which had 52 bugs AEGIS could not fix),
every bug here maps to a specific deterministic rule in AEGIS's fixer library.
AEGIS should heal all 24 without falling back to the AI path.

---

## Bug map

### `ci-pipeline.yml` — 14 bugs

| # | Location | Bug | AEGIS fixer |
|---|----------|-----|-------------|
| 1 | `env` | `APP_BUILD: "${{ 'github.run_number' }}"` — quoted expression returns literal string | `fixQuotedExpressionLiteral` |
| 2 | `build-app` permissions | `contents: none` — blocks `actions/checkout` | `fixContentsNonePermission` |
| 3 | `build-app` setup-node | `cache: yarn` — no `yarn.lock` committed, cache error every run | updated `fixNpmCacheNolockfile` |
| 4 | `build-app`, `unit-tests`, `integration-test` | `npm ci` — no lockfile committed, ENOLOCK error | `fixNpmCiToInstall` |
| 5 | artifact uploads | `retention-days: "30"` and `"7"` — string instead of integer | `fixRetentionDaysType` |
| 6 | `unit-tests` artifact upload | `matrix.node-version` — matrix key is `node` not `node-version`, produces empty artifact name | `fixArtifactNameMismatch` |
| 7 | Postgres service env | `POSTGRES_NAME: appdb` — official image uses `POSTGRES_DB`, DB never created | `fixPostgresServiceConfig` |
| 8 | Postgres service options | `health-retries: 3` — too low, container marked unhealthy before Postgres is ready | `fixPostgresServiceConfig` |
| 9 | wait step | `pg_isready -h postgres` — host should be `127.0.0.1` from inside job steps | `fixPostgresServiceConfig` |
| 10 | schema step | `psql -h postgres` — same host error, ECONNREFUSED | `fixPostgresServiceConfig` |
| 11 | integration test env | `DATABASE_URL: ...@postgres:5432/appdb` — wrong host in connection string | `fixPostgresServiceConfig` |
| 12 | `unit-tests`, `integration-test` needs | `needs: [build_app]` — job is `build-app` (hyphen), underscore is unknown | `fixDanglingNeedsReference` |
| 13 | `integration-test` if condition | `needs.build_app.result` — underscore ID silently returns empty string | `fixNeedsContextKeyMismatch` |
| 14 | `build-app` step | Missing `id: build-meta` on step that writes to `$GITHUB_OUTPUT` | `fixMissingStepIdForOutput` |

### `code-quality.yml` — 5 bugs

| # | Bug | AEGIS fixer |
|---|-----|-------------|
| 15 | `group: ci-${{ github.ref }}` — identical to `ci-pipeline.yml`'s concurrency group — workflows cancel each other | `crossFileConsistencyCheck` |
| 16 | `SONARCLOUD_TOKEN` — SonarCloud requires `SONAR_TOKEN`, auth fails silently | `fixSonarCloudConfig` |
| 17 | `-Dsonar.sources=source/` — source directory is `src/`, SonarCloud scans zero files | `fixSonarCloudConfig` |
| 18 | `needs.lint_check.result` — job is `lint-check` (hyphen), underscore returns empty | `fixNeedsContextKeyMismatch` |
| 19 | `== 'passed'` — invalid GitHub result value, valid: `success/failure/cancelled/skipped` | `fixWrongResultValueInIf` |

### `release-flow.yml` — 5 bugs

| # | Bug | AEGIS fixer |
|---|-----|-------------|
| 20 | `RELEASE_VERSION: "${{ 'github.event.release.tag_name' }}"` — quoted expression, returns literal | `fixQuotedExpressionLiteral` |
| 20b | `npm ci` in `build-release` — no lockfile committed | `fixNpmCiToInstall` |
| 21 | `retention-days: "7"` — string not integer | `fixRetentionDaysType` |
| 22 | `needs.build_release.result` and `needs.validate_release.outputs.tag` — underscore IDs, silently empty | `fixNeedsContextKeyMismatch` |
| 23 | `needs.build_release.result == 'passed'` — `passed` not a valid result value | `fixWrongResultValueInIf` |

---

## How to use

```bash
git init
git add .
git commit -m "initial: aegis fixable test case"
git remote add origin https://github.com/YOUR_USERNAME/aegis-fixable.git
git push -u origin main
```

Then open AEGIS → Add repo → Click **HEAL**

---

## Expected AEGIS behaviour

AEGIS should:
1. Detect the failing workflows
2. Run static YAML analysis (no logs needed for most fixes)
3. Apply rule-based fixes for all 24 bugs in one pass
4. Create a PR that passes all checks

| What AEGIS fixes | Fixer path |
|-----------------|------------|
| Bugs 1, 20 (quoted expressions) | Rule-based — `fixQuotedExpressionLiteral` |
| Bug 2 (`contents: none`) | Rule-based — `fixContentsNonePermission` |
| Bug 3 (yarn cache) | Rule-based — updated `fixNpmCacheNolockfile` |
| Bugs 4, 20b (`npm ci`) | Rule-based — `fixNpmCiToInstall` |
| Bugs 5, 21 (string retention-days) | Rule-based — `fixRetentionDaysType` |
| Bug 6 (matrix.node-version) | Rule-based — `fixArtifactNameMismatch` |
| Bugs 7–11 (Postgres config) | Rule-based — `fixPostgresServiceConfig` |
| Bugs 12 (dangling needs) | Rule-based — `fixDanglingNeedsReference` |
| Bugs 13, 18, 22 (needs underscore) | Rule-based — `fixNeedsContextKeyMismatch` |
| Bug 14 (missing step id) | Rule-based — `fixMissingStepIdForOutput` |
| Bug 15 (concurrency collision) | Engine — `crossFileConsistencyCheck` |
| Bugs 16–17 (SonarCloud config) | Rule-based — `fixSonarCloudConfig` |
| Bugs 19, 23 (wrong result values) | Rule-based — `fixWrongResultValueInIf` |
