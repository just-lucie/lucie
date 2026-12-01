# Bloom & Brew

Editable React, TypeScript and SVG source for the café at the repository root. The original notebook is maintained in `dictation/index.html`. The Cloudflare Pages deployment serves the checked-in root `index.html` and `assets/`.

## Local development

Use Node.js 22.12 or later. From this folder:

```sh
npm ci
npm run dev
```

The local café opens its built-in notebook by default.

## Build for the deployed site

```sh
VITE_ORIGINAL_DICTATION_PATH=./dictation/ npm run build -- --base ./
```

The build goes into `dist/`. When publishing café changes, copy the generated assets to the repository's root `assets/` and update the corresponding asset references in the root `index.html`. Keep the root's legacy `#login` redirect and the separate `login.html`. Test the café and `dictation/` together before updating the production branch.
