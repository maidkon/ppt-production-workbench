# Rendering and Preview

Preview rendering order:

1. Gotenberg, when `GOTENBERG_URL` is set or a local server is running at `http://localhost:3000/forms/libreoffice/convert`.
2. Local LibreOffice or `soffice`.
3. Manual fallback: export PPTX to PDF, then rerun `node scripts/render-preview.mjs <deck.pdf>`.

Start optional Gotenberg service:

```powershell
docker run --rm -p 3000:3000 gotenberg/gotenberg:8
```

Preview outputs go to `dist/<deck-id>/preview/`.
