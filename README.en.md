# Economics Atlas

[GitHub Actions](https://github.com/fy2v5tpzk4-create/economics-atlas/actions/workflows/check.yml) · [Source checksums](SOURCE.sha256) · [MIT](LICENSE)

[简体中文](README.md) · **1.0.0-rc.4** · [Release notes](RELEASE-NOTES.md) · [Acceptance record](docs/open-source.md)

What happens to a bakery's profit when it raises prices? How does the same market look to a household or the government? Economics Atlas is a bilingual simulation for exploring those questions. Follow daily trades, inventories and cash flows, test a decision on two copies of the economy, then compare the forecast with the run you chose.

**Maintenance phase · Release candidate**　RC4 reconciles tax receipts, profits and household net saving with transactions. It removes intermediate marketing services from GDP. The simulations show pronounced employment swings and long-term borrowing pressure. Back up saves before upgrading.

[Model audit](docs/economic-audit.md) · [Long simulations](docs/long-run.md) · [Cash flows](docs/flows.md) · [Policy parameters](docs/policies.md) · [Teaching coverage](docs/teaching-coverage.md) · [Code of conduct](CODE_OF_CONDUCT.md)

## Install

Clone the repository with Git or extract the source archive, keeping hidden files.

```sh
git clone https://github.com/fy2v5tpzk4-create/economics-atlas.git
cd economics-atlas
```

With Node.js 22+ installed, run the following commands alongside `package.json`. The build and Node tests work offline without installing any npm packages.

```sh
node build.js
npm test
node server.js
```

Visit <http://127.0.0.1:8787/>. Stop the server with Ctrl+C. Click **EN** in the top bar for English. On narrow screens open ☰. After the first load on localhost or HTTPS, allow the service worker to install. Stop the server and reload to test offline play. After pausing, wait for **Saved** before reloading. Export saves before upgrading. Replace both built files and close old tabs to activate an update. Co-op requires a reachable server. [Setup and troubleshooting](docs/run.md) · [Private hosting](docs/coop.md)

## Classroom

Choose **Classroom** to shift one curve, move along it or test a ceiling or floor. Export the plot as SVG. Compare two tax policies against the same baseline and export your notes with the data as CSV. [Instructions and assumptions](docs/classroom.md)

Open `dist/student.html` for the standalone tool. Print the blank exercises from `dist/worksheet-zh.html` or `dist/worksheet-en.html`. This snapshot excludes teacher-only material. The game retains its public learning lab with self-check explanations.

## Try three perspectives

1. **Tutorial** takes about ten minutes. Interpret growing bakery inventory, try a 50% adjustment and compare two 15-day forecasts. You can decline, skip, exit or replay. Progress is separate from regular saves.
2. **First game** starts paused on Easy. AI runs government and households. Try 50% of the unit-price proposal, inspect the costs, then confirm or ignore it. Run 30 days. The group profit target of 10,000 is optional. This run uses a regular slot.
3. **Switch roles** opens from the menu or the first-game review. A separate replay gives you the government seat. Compare two tax decisions with keeping rates unchanged. Follow actual outcomes through day 45, including AI adjustments.

## Explore

| Area | What to try |
|---|---|
| Worlds | Single role, linked roles, sandbox or 20 scenarios. Pick a seed and one of three difficulties. |
| Decisions | Pause or set five speeds. Fiscal measures wait 14 days, central bank settings seven. Firm and household choices generally affect the next settlement. |
| Advisor | Five adoption levels for continuous changes. Accept or decline discrete actions. Preview on copies before confirming. |
| Markets | Trace 30 goods and services across 15 industries, 20 policies, 50 shocks and 150 milestones. |
| Learning lab | Explore 50 graphs and 60 activities with explanations. Lab settings stay separate from gameplay. |
| Reports | Daily, monthly, quarterly and annual views. Export CSV, JSON, HTML or DOCX, or print to PDF using the system dialog. |
| Saves & ranks | Four local slots with JSON backups. Restore replaces the selected slot. Imported runs are unranked. |
| Co-op | Three private seats with pause voting and AI takeover on disconnect. Rooms live in server memory. |

## Documentation

[Play guide](docs/play.md) · [Decisions](docs/controls.md) · [Content](docs/content.md) · [Learning](docs/learning.md) · [Model and assumptions](docs/model.md) · [Formula index](docs/formulas.md)

[Architecture](docs/architecture.md) · [API](API.md) · [State](SCHEMA.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [Release procedure](docs/releasing.md)

Fictional inputs and single runs cannot establish causality or predict real economies. Physical devices remain unverified. Original code is licensed under [MIT](LICENSE). Retain the copyright and permission notices. See the [release manifest](RELEASE-MANIFEST.md) and [third-party inventory](THIRD_PARTY.md). This snapshot omits the original repository history.
