# Booster Pack: Wedding Edition

A small Next.js site for asking the groomsmen. Each one gets a link to their own
page with a Yu-Gi-Oh!-style card hidden under a scratch-off layer. Scratching
away about 60% of it reveals the card, and sparkles fly as you scratch.

## Layout

| Path                              | What it is                                                   |
| --------------------------------- | ------------------------------------------------------------ |
| `src/app/groomsmen.ts`            | Everyone with a pack: their name and card page               |
| `src/app/page.tsx`                | Home page ("See My Hand"): a display box of booster packs    |
| `src/app/pack-link.tsx`           | Rips a pack open when tapped, then opens its card page       |
| `src/app/[imageId]/page.tsx`      | One card's page, where the card back is scratched off        |
| `src/components/card-back-art.ts` | The card back from the ripped pack, drawn as the scratch-off |
| `src/components/yugioh-card.tsx`  | Shows `public/<imageId>.jpeg` under the scratch-off          |
| `src/components/scratch-off.tsx`  | Canvas scratch-off with the sparkle effect                   |
| `public/*.jpeg`                   | Card images, 300×438, named after their slug                 |

## Adding a card

1. Add the image as `public/<slug>.jpeg`.
2. Add `{ name, href: "/<slug>" }` to `GROOMSMEN` in `src/app/groomsmen.ts`.

The site is statically exported. The card pages are generated from
`GROOMSMEN`, so a slug missing from it won't get a page.

## Development

You need Node 24. With Nix, `nix develop` (or direnv, via `.envrc`) gives you
Node, Biome and nixfmt. On NixOS the shell also points npm's Biome wrapper at
the Nix binary, because the prebuilt one from npm won't run there.

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # biome check
npm run format   # biome format --write
npm run build
```

The project uses Next.js 16 with the React Compiler, Tailwind CSS 4, TypeScript
and Biome. Next.js 16 has breaking changes from older versions. Check the docs
in `node_modules/next/dist/docs/` before relying on APIs you remember.

## CI and deployment

- **CI** (`.github/workflows/ci.yaml`) runs `biome ci`, `tsc --noEmit` and
  `next build` on every pull request and on pushes to `main`.
- **Deploy** (`.github/workflows/publish.yaml`) builds on every push to `main`
  and publishes the static export to GitHub Pages. `actions/configure-pages`
  adds the static export settings and base path at build time, so
  `next.config.ts` doesn't need them.
- Dependabot keeps dependencies up to date (`.github/dependabot.yml`).
