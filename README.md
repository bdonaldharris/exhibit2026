# Exhibit 2026

A playable, miniature living museum of B Donald Harris' 2026 journey, created for the DEV Community New Year Challenge. Meet Chibi B, explore the atrium, and visit the BIT Voices Podcast studio.

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
```

Open the local address printed by Vite. Use **WASD** or **arrow keys** to move, **E** or **Enter** to interact or advance dialogue, and **Escape** to dismiss dialogue. Touch controls are available on small screens.

Run `npm run build` to type-check and create the static site in `dist/`; `npm run preview` serves that build locally.

## Making it yours

Dialogue and temporary artifact text live in `src/content.ts`. The characters and environments are original procedural placeholder geometry in `src/main.ts`, ready to be replaced with final assets. Other doors are intentionally marked as coming soon; the podcast studio is the only accessible exhibit in this prototype.
