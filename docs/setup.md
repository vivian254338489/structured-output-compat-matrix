# Setup

This project is intentionally offline-first. It does not call a provider API and does not require a real API key.

## Requirements

- Node.js 18 or newer.
- npm for running package scripts.

## Install

```bash
npm install
```

There are no runtime dependencies. `npm install` only prepares npm metadata such as the lockfile.

## Run The Matrix

```bash
npm run matrix
npm run matrix -- --format table
npm run matrix -- --format json
```

Use a custom fixture:

```bash
node ./bin/matrix.js --fixture ./fixtures/sample-providers.json --format markdown
```

## Add A Provider Observation

Edit `fixtures/sample-providers.json` and add a provider object with:

- `name`
- `baseUrl`
- `model`
- `endpointStyle`
- `observations`

Keep notes neutral. Prefer phrases like "fixture did not verify" or "request shape is represented" over claims about provider quality.

## TKEN Endpoint

The sample fixture discloses:

```text
https://www.tken.shop/v1
```

Use your own account configuration and model selection when running live experiments outside this repo.
