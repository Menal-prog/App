# StyleNest Website Package

## Contents
- `index.html`, `assets/`, and `src/assets/images/` at the root of this archive: the compiled, production-ready static website bundle.
- `source/`: full TypeScript, React, Tailwind CSS, and Express + Gemini source code.

## Running the Static Website
Because modern ES modules require HTTP(S), serve the root folder with any static web server (or upload the root files directly to Netlify, Vercel, Cloudflare Pages, or GitHub Pages):

```bash
npx serve .
```

## Running the Full-Stack App with Live Gemini Support Assistant
1. Inside `source/`, install dependencies:
   ```bash
   npm install
   ```
2. Set `GEMINI_API_KEY` in a `.env` file (see `.env.example`).
3. Start the server:
   ```bash
   npm run dev
   ```
   The app and API will be available at `http://localhost:3000`.
