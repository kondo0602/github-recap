# GitHub Recap 2025

## Setup

```bash
pnpm install
```

Create `.dev.vars` file for local development:

```env
GITHUB_TOKEN=your_github_personal_access_token
```

## Development

```bash
# Frontend only
pnpm dev

# Frontend + API (requires .dev.vars)
pnpm run build
pnpm run preview
```

## Deploy

```bash
pnpm run pages:deploy
```

Set production secret:

```bash
npx wrangler pages secret put GITHUB_TOKEN
```
