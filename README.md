# Kalamay Design Studio website

The studio logo is a 3D building that stays on screen on every page. Its windows hold all 70 renders.

## Open it on Windows

**Quickest:** double-click `Kalamay website.html` (delivered separately). Nothing to install.

**On localhost:**
1. Install Node.js (LTS) from https://nodejs.org and restart the computer.
2. Unzip this folder.
3. Double-click `START-WEBSITE.bat`. The first start takes a few minutes because it downloads what it needs.
4. The browser opens http://localhost:3000. Keep the black window open while you use the site.

By hand, in a terminal in this folder: `npm install`, then `npm run dev`.

## Change things

| What | Where |
| --- | --- |
| Phone numbers, email, address, services, principles | `data/studio.ts` |
| Project names, texts, sky colours | `data/projects.ts` |
| What the building does at each stop | the `pose` lines in `components/views/*.tsx` |
| Renders | put files in `source/renders/<project>/`, list them in `data/projects.ts`, run `npm run images` |
| Colours and type | `app/globals.css`, `lib/tower/pose.ts` |

## Contact form

The form does not send by itself until a mail service is connected; until then it tells the visitor so and opens
a ready email. To connect it, set `RESEND_API_KEY` and `CONTACT_FROM` (see https://resend.com) on the host.

## Put it online

`npm run build` and `npm start` on any Node.js host, or `npm run build:static` for plain files in `out/`.
Set `NEXT_PUBLIC_SITE_URL` to the real address first. Static files have no mail endpoint, so the form opens an email.

Fonts: Unbounded and Onest, SIL Open Font License, in `app/fonts`.
