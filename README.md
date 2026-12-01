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

Run `npm run deploy` to build the app and publish the `dist` folder to the `gh-pages` branch.

In **Settings → Pages**, set the source to **Deploy from a branch**, select **`gh-pages`**, and choose **`/ (root)`**. GitHub will then serve the site at the URL below. The GitHub Actions workflow is retained for automated builds, but `npm run deploy` is the publishing method for this project.

Expected site URL: <https://balamurugan-cholas.github.io/asset-management/>

## Data

The app starts with fictional portfolio records across restaurant, office and catering locations. Changes are saved in the current browser's local storage. This version does not synchronize records between users or devices.
