# Own Goal
- Push directly to `main`; no PRs. Never force-push. GitHub Pages is meant to serve `main` from the root, so every push is a release once it is on.
- This repo is intended to be public: no personal details, credentials or private notes.
- `index.html` is generated. Edit `src/`, run `sh src/build.sh`, commit both.
- After any rule change run the bots (four shards in parallel, and with `TOP=0` for short screens). After any change that touches sound, record and measure the live output.
- Record playtest verdicts and decisions in `DESIGN.md`.
