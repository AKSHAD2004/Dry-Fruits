# Balaji Mall — Wholesale Raisins

Wholesale dry fruits and premium vineyard raisins supplier website based in Solapur, Maharashtra, serving retailers, distributors, and food manufacturers across India.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (dev server & bundler)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** (icons)

## Prerequisites

- [Node.js](https://nodejs.org/) (v20+ recommended)
- npm

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd "Dry Fruits"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional)**
   Copy `.env.example` to `.env.local` and fill in values if needed:
   ```bash
   cp .env.example .env.local
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Vite dev server on port `3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |

## Project Structure

```text
├── .github/workflows/ci.yml   # GitHub Actions CI (typecheck & build)
├── .env.example               # Example environment variables
├── index.html                 # App entry HTML
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx                # Main application layout
    ├── main.tsx               # React entry point
    ├── index.css              # Global & Tailwind styles
    ├── data/balajiData.ts     # Product, gallery, and review data
    └── components/            # UI sections and modals
```

## License

This project is licensed under the [MIT License](LICENSE).
