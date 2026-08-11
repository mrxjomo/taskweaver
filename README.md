# 🧵 taskweaver

![CI](https://img.shields.io/github/actions/workflow/status/YOUR_ORG/taskweaver/ci.yml?branch=main&label=CI)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20-brightgreen)
![Release](https://img.shields.io/github/v/release/YOUR_ORG/taskweaver?include_prereleases)

An **AI-powered task decomposer** that turns a big, fuzzy goal into a concrete
phase-by-phase, step-by-step plan — in your terminal, as Markdown checklists,
or as JSON for your own tools.

## ✨ Features

- Breaks any goal into 4 phases: Define & Scope → Plan → Execute → Review & Ship
- Works fully offline with a template-based heuristic decomposer
- Optional AI mode: set `ANTHROPIC_API_KEY` for a goal-specific LLM-generated plan
- Three output formats: `text`, `markdown` (checkboxes), `json`
- Optional `--depth 2` for sub-steps under every step

## 📦 Install

```bash
git clone https://github.com/YOUR_ORG/taskweaver.git
cd taskweaver
bash scripts/setup.sh
npm install
```

## 🚀 Usage

```bash
node src/taskweaver.js plan "Launch a SaaS product"
```

```
🎯 Goal: Launch a SaaS product

▸ Define & Scope
   • Clarify the end goal and success criteria for "Launch a SaaS product"
   • List constraints (time, budget, skills) for "Launch a SaaS product"
   ...
```

Get a Markdown checklist you can drop into an issue or notes app:

```bash
node src/taskweaver.js plan "Learn Spanish" --depth 2 --format markdown > plan.md
```

Get machine-readable JSON:

```bash
node src/taskweaver.js plan "Write a book" --format json
```

Enable AI-generated, goal-specific plans:

```bash
export ANTHROPIC_API_KEY=sk-ant-...
node src/taskweaver.js plan "Move to a new city" --depth 2
```

## 🧰 npm scripts

| Script | Description |
|---|---|
| `npm start` | Run the CLI (`src/taskweaver.js`) |
| `npm test` | Run the unit tests |
| `npm run tracker` | Show achievement badge progress |
| `npm run roadmap` | Show the Day 1 → Month 1 roadmap |

## 🏆 GitHub achievement scripts

```bash
bash scripts/unlock-all.sh
bash scripts/quickdraw.sh
bash scripts/yolo.sh
bash scripts/publicist.sh
bash scripts/pull-shark.sh 2
bash scripts/pair-extraordinaire.sh "Marie Curie" "marie@example.com"
```

All scripts require [`gh`](https://cli.github.com/) authenticated (`gh auth login`) and auto-detect your repo.

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

[MIT](LICENSE)
