# Mathuram Asset Operations

A responsive asset, inventory, maintenance and work-order management app.

## Run locally

```bash
npm ci
npm run dev
```

## Build

```bash
npm run build
```

## Deploy

The `main` branch is configured to build and publish to GitHub Pages through GitHub Actions. Push changes to `main`; the workflow builds `dist` and deploys it. The repository's Pages publishing source must be set to **GitHub Actions** once in **Settings → Pages**.

Expected site URL: <https://balamurugan-cholas.github.io/asset-management/>

## Data

The app starts with fictional portfolio records across restaurant, office and catering locations. Changes are saved in the current browser's local storage. This version does not synchronize records between users or devices.
