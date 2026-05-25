# Install Status

Last checked: 2026-05-25 Asia/Shanghai

## Skills

- `pdf`: installed in the global Codex skills directory.
- `screenshot`: installed in the global Codex skills directory.
- `playwright`: installed in the global Codex skills directory.
- `slides`: not installed. Both the Codex skill installer and `npx skills add https://github.com/openai/skills --skill slides` reported that no matching skill exists in the current OpenAI skills repository.

Restart Codex to pick up newly installed global skills.

## System Tools

- Poppler: installed; `pdftoppm.exe` is available under the WinGet package directory and is auto-discovered by `scripts/export-preview.mjs`.
- LibreOffice: attempted through `winget`; the latest package failed with an installer hash mismatch, and the pinned version attempt timed out. Preview export records a status file when `soffice` is unavailable.

## Project Toolchain

- Node dependencies installed with `npm install`.
- PPTX generation uses `pptxgenjs`.
- QA uses `jszip`, `fast-xml-parser`, `yaml`, and `zod`.
- Markdown slide alternatives are installed locally through `@marp-team/marp-cli` and `@slidev/cli`.
- Data visualization is supported through `echarts` and `@observablehq/plot`.
- Preview rendering can use optional Gotenberg at `GOTENBERG_URL` or `http://localhost:3000/forms/libreoffice/convert`.

## Security Notes

- `npm audit` reports 6 moderate vulnerabilities through `@slidev/cli -> monaco-editor -> dompurify`.
- `npm audit fix` cannot resolve them safely; `npm audit fix --force` would install a breaking Slidev version.
- The main PPTX pipeline does not execute Slidev at runtime. Treat Slidev as an optional Markdown-deck lane until upstream dependencies are updated.
