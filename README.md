# GitHub Recap 2025

Your GitHub activity visualized. 
Enter a GitHub username and see your 2025 contributions at a glance.

<img width="1200" height="628" alt="image" src="https://github.com/user-attachments/assets/08b77689-8e90-4d0b-b076-67ec621d1218" />

## Features

- 🔓 No login required - just enter a username
- 📊 Total contributions and world ranking percentage
- 🔥 Most active day and longest streak
- 💻 Top language usage
- 📈 Weekly activity chart
- 🏆 Top repositories by commits
- 📅 Weekday vs Weekend contribution breakdown

## Development

### Setup

```bash
pnpm install
```

Create `.dev.vars` from the example:

```bash
cp .dev.vars.example .dev.vars
```

Add your GitHub Personal Access Token to `.dev.vars`:

```env
GITHUB_TOKEN=your_github_personal_access_token
```

### Run Development Server

```bash
# Frontend + API (full local environment)
pnpm preview
```

## Release

```bash
pnpm release
```

For first-time deployment, set the production secret:

```bash
npx wrangler pages secret put GITHUB_TOKEN
```
