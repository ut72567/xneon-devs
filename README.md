# XNEON DEVS

Official software and systems engineering web platform for **XNEON DEVS** (a division of **XNEON Technologies**).

**WE INVENT. ENGINEER WITHOUT LIMITS.**

## Architecture

- **Interactive WebGL Homepage (`index.html`)**: Scroll-driven 3D particle choreography built with Three.js and custom GLSL shaders (`src/webgl/`, `src/scroll/`), morphing across seven formations and converging into the complete official XNEON logo.
- **Multi-Page Platform**:
  - `/` — Interactive Home
  - `/about.html` — About XNEON & Official Brand Identity
  - `/engineering.html` — Engineering Overview
  - `/products.html` — Product Ecosystem Overview
  - `/products/forgix.html` — XNEON Forgix
  - `/products/keevo.html` — Keevo
  - `/products/kinora-os.html` — Kinora OS
  - `/open-source.html` — Open Source Repositories
  - `/docs.html` — Documentation Portal
  - `/downloads.html` — Downloads & Release Status
  - `/updates.html` — Updates & Changelog
  - `/contact.html` — Contact & Community
  - `/404.html` — Custom 404 Page

## Development & Build

```bash
npm install
npm run dev
npm run build
```

Production builds output to `dist/` and are deployed via `.github/workflows/deploy.yml` to `https://devs.xneon.qzz.io/`.
