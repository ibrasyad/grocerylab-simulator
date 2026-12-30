# GroceryLab — Ibnulab Theme Patch (Light + Warm Dark Mode)

Drop-in files that restyle `grocerylab-simulator/web/` to match the `ibnulab-portfolio` editorial aesthetic:

- **Light (`Ibnulab Paper`)**: `#F8F5ED` paper, `#F5EFE6` surface, `#2F2F2F` ink, `#625D53` muted, `#D8CCBA` border, `#526F46` sage accent, `#8B6F4E` earth secondary.
- **Dark (`Ibnulab Dusk`)**: `#1A1916` warm charcoal paper, `#23211C` surface, `#EDE8DC` warm cream ink, `#A9A192` muted, `#3E3A32` border, `#8FB07F` soft sage accent, `#C0A079` warm earth secondary.
- **Typography**: `Playfair Display` (display headings), `Lora` (body prose on About), `Dancing Script` (available via `font-script`), `Inter` (UI controls/tables/metrics) with metric-adjusted local fallback `@font-face` rules.
- **Brand mark & favicon**: Updated from emerald `#059669` to sage `#526F46`.

## How to apply

Extract this zip into the **root** of your `grocerylab-simulator` repository, overwriting existing files:

```bash
unzip -o grocerylab-ibnulab-theme-patch.zip -d /path/to/grocerylab-simulator
cd /path/to/grocerylab-simulator/web
npm run lint && npm run build
```

Then inspect with `git diff` before committing.

## Files included

- `web/index.html`
- `web/public/favicon.svg`
- `web/src/App.tsx`
- `web/src/components/AboutPage.tsx`
- `web/src/components/BrandMark.tsx`
- `web/src/components/ConfigEditor.tsx`
- `web/src/components/ErrorBoundary.tsx`
- `web/src/components/ExportModal.tsx`
- `web/src/components/Header.tsx`
- `web/src/components/MarkdownRenderer.tsx`
- `web/src/components/ProgressBar.tsx`
- `web/src/components/RawYamlEditor.tsx`
- `web/src/components/SummaryDashboard.tsx`
- `web/src/components/config/CatalogPanel.tsx`
- `web/src/components/config/EventsPanel.tsx`
- `web/src/components/config/PersonasPanel.tsx`
- `web/src/components/config/SeasonalityPanel.tsx`
- `web/src/index.css`
- `web/src/types/theme.ts`
