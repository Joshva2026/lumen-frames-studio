# Lumen Frames Studio

Static website for a photography studio: pinned hero, scroll-driven effects, work filter with project view, packages, events, studio hours and an enquiry form that opens WhatsApp.

## Run locally
Open `index.html` in a browser. No build step is needed.

## Deploy
Import this repository in Vercel as a static site. No build command or output directory is needed.

## Before launch
- Replace the placeholder name, address, email, prices and testimonials in `index.html`.
- Replace the sample photos (currently from Unsplash) with the studio's own work.
- Set a form endpoint in the `ENQUIRY_ENDPOINT` setting if enquiries should go somewhere other than WhatsApp.

## Admin area
- `admin.html` edits events, packages and working hours. Changes are saved to `content.json`.
- Saving calls `api/save.js`, which commits `content.json` to GitHub. Vercel then redeploys the site.
- Environment variables to set in Vercel (Settings > Environment Variables):
  - `ADMIN_PASSWORD`: the password for the admin page.
  - `GITHUB_TOKEN`: a fine-grained GitHub token with Contents read and write access to this repo only.
  - `GITHUB_REPO`: `Joshva2026/lumen-frames-studio`.
  - `GITHUB_BRANCH` (optional): defaults to `main`.
- Do not commit secrets to the repo.
