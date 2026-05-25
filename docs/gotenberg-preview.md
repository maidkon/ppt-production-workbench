# Optional Gotenberg Preview Service

Use Gotenberg when local LibreOffice is unavailable or unreliable.

```powershell
docker run --rm -p 3000:3000 gotenberg/gotenberg:8
```

Then run:

```powershell
npm run preview:example
```

Advanced:

```powershell
$env:GOTENBERG_URL = "http://localhost:3000/forms/libreoffice/convert"
node scripts/render-preview.mjs dist/consulting-strategy/consulting-strategy.pptx
```

If Docker is not installed, export the PPTX to PDF manually and run:

```powershell
node scripts/render-preview.mjs path\to\deck.pdf
```
