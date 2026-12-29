# Working on the encyclopedia

## 1. Install

You need [Node.js](https://nodejs.org) 22.23 or later, Git, and an invitation to the private data repository
(accept it on GitHub first).

```bash
git clone https://github.com/ShuaibAsh/quranic-encyclopedia.git
cd quranic-encyclopedia
git clone https://github.com/ShuaibAsh/quranic-encyclopedia-data.git data/raw
npm install
npm run data:import
npm run dev
```

The site opens at http://localhost:4321. The data must be in `data/raw`: the site reads `data/processed`, which
`npm run data:import` makes from it. Run it again whenever the data changes.

GitHub asks you to sign in for the private repository: use [GitHub Desktop](https://desktop.github.com) or `gh auth login`.

## 2. Propose a change

Work on your own branch, then open a pull request. Do not push to `main`.

```bash
git switch -c my-change
npm test
npm run build
git push -u origin my-change
```

- Full-text search in verses only works after `npm run build`, with `npm run preview`.
- `npm run test:e2e` tests the pages in Chrome. Run it while `npm run preview` is running, after a build.
- A change to the data goes in the data repository, on a branch as well (`cd data/raw`).

## 3. Rules

Read [CLAUDE.md](CLAUDE.md) first: its content rules are not negotiable. In short:

- Never change the Arabic text of the Qur'an, and never rewrite a translation.
- Never invent a verse, title, reference or commentary. What is missing is shown as missing.
- Keep the data private: publication rights are not confirmed. Never commit `data/` to this repository, which is public.
- Only the owner publishes the site. Do not run `scripts/deploy-pages.sh`.

## What you do not have

The scanned volumes (PDF) are not shared. Only the scripts in `scripts/word-index/`, which read the printed index, need them.

## Where things are

[docs/architecture.md](docs/architecture.md) for the code, [docs/data-model.md](docs/data-model.md) for the data,
[docs/design-system.md](docs/design-system.md) for the look, [docs/word-index.md](docs/word-index.md) for the word index.
