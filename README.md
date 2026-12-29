# Abderrahmane Messaoudi

Personal cybersecurity and computer engineering portfolio built with React, Vite, TypeScript, Tailwind CSS, Framer Motion and Lucide. All interactions run in the browser. The site's fonts and hero artwork are served locally.

## Run locally

Use Node.js 22.12+ or Node.js 24 with npm.

```sh
npm ci
npm run dev
```

Press Cmd+K or Ctrl+K to search pages, projects, tools, and actions. Arrow keys change the selection. Enter opens it and Escape closes a palette or project. Use the sun or moon in the header to change themes. The site remembers that choice in local storage and respects the device's reduced motion setting.

## Personalize

- Edit `src/data/profile.ts` for the email address, profile links, and timeline. The hero, contact section and command palette use the same destinations. To host a CV on the site, put a PDF in `public/` and set `Download CV` to its root path, such as `/cv.pdf`.
- Edit `src/data/projects.ts` for case studies, technology tags, and diagram labels. `src/components/TopologyMap.tsx` defines the node positions and connections. `src/components/Diagram.tsx` defines the component icons.
- Put project photos in `src/assets/dossiers/` using the file names below. The gallery uses the original images, skips missing files and only loads them when the dossier opens. Rebuild after changing the files. The image captions, order and alternative text are in `src/data/projects.ts`.
- The alerts, radio readings, and private routing controls in `src/components/MiniLabs.tsx` are local simulations. They do not send data or interact with a real network.
- The skill tiles live in `src/components/BentoSkills.tsx`. Theme, typography, and layout tokens are in `src/styles/global.css`.

### Dossier images

Use a lowercase extension such as `.png`, `.jpg`, `.jpeg`, `.webp` or `.avif` with each name.

| Image                             | File name without extension |
| --------------------------------- | --------------------------- |
| ESP32 wireless tool               | `esp32`                     |
| NetFreex home screen              | `netfreex-home`             |
| NetFreex shows library            | `netfreex-shows`            |
| NetFreex movies library           | `netfreex-movies`           |
| SOC lab security events dashboard | `wazuh`                     |

Select an image to enlarge it. The viewer supports zoom and arrow keys for switching between screenshots. Escape returns to the dossier.

## Build and publish

```sh
npm run build
npm run preview
```

Serve the contents of `dist/` at the root of a static HTTPS host. No environment variables, backend, or API keys are needed. Use HTTPS for clipboard access. The production build includes third-party license notices.

## Test

The Playwright suite uses the production build. It covers the three project views, six dossiers, mini-labs, responsive layouts, command palette, clipboard, focus restoration and reduced motion. It runs axe WCAG checks in both themes.

```sh
npm run build
npx playwright install chromium
npm test
```

To use an existing Chromium installation instead, set `CHROMIUM_PATH` to its executable path and skip the browser install.
