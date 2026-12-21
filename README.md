# Reflection Media — Site Bundle

A static, single-page marketing site. No build step. Drop the folder onto any static host.

## Folder structure

```
reflection-media-site/
├── index.html      ← the entire site (markup + styles + JS inline)
├── fonts/          ← 10 PP Editorial Old weights (loaded via @font-face)
├── images/         ← homepage social preview image
└── README.md
```

## Social preview image

The homepage references `images/jesse.jpg` in its social preview and organization metadata. To change the preview image, update those references and the `og:image:alt` text in `index.html`.

## External assets used

These load from the public internet at runtime — no install needed:

- **General Sans** (body font) — Fontshare CDN
- **Vimeo player** — `player.vimeo.com` for the hero loop and 4 portfolio embeds

If your hosting environment blocks third-party requests, the page still renders; the body font falls back to the system sans stack and the Vimeo iframes show their normal "video failed to load" state.

## Vimeo embeds

The portfolio uses standard `player.vimeo.com/video/{ID}` URLs. If a video shows "Private video" in the player, it's because the videos are review-link-only. To fix:

1. Open the Vimeo source video.
2. Privacy → "Hide this video from Vimeo, but allow embedding on any domain."
3. The current embed will start working — no code change needed.

Alternatively, grab the official `<iframe>` embed code from Vimeo and paste it over the existing one.

## Contact and booking

The `Schedule an Intro Call` buttons use your Google Calendar appointment URL. `Connect With Us` and the footer email link open a message to `info@reflectionmedia.io`.

The `Tell Us About Your Project` form submits to Formspree. Its email workflow sends to `jesse@reflectionmedia.io`, the inbox behind the public `info@reflectionmedia.io` forwarding address.

To change the form, copy the public `https://formspree.io/f/...` endpoint from the [Formspree dashboard](https://formspree.io/forms/) into `data-formspree-url` on the homepage inquiry form. Do not use an API key here. Send one labeled test inquiry and check the target inbox. If no endpoint is configured, the form opens an email draft instead. The production site records a `generate_lead` event only after Formspree accepts a submission; it does not include form field values.

## Homepage analytics

The hero's **View Our Work** button sends `view_our_work_click` once per activation instead of `internal_navigation_click`. The header's Work link still uses `internal_navigation_click`. Compare the button's event count and total users with the Work section's reach separately: clicking the button is not the same as viewing the section.

The hero's **Explore Live Event Production** link sends `live_event_production_click` once per activation. This excludes the Services menu, the service listing, and the Bless God Summit featured project, which links directly to the case study.

The homepage sends two GA4 engagement events, once per milestone or section per page load:

- `homepage_scroll_depth`: `homepage_depth` is `25%`, `50%`, `75%`, or `90%`, measured at the bottom of the viewport while scrolling.
- `homepage_section_reached`: `homepage_section` is Featured Projects, Services, Work, or Contact. A visible slice must stay on screen for one second.

In GA4, report on the event-scoped dimensions **Homepage Scroll Depth** (`homepage_depth`) and **Homepage Section** (`homepage_section`). Use these events separately from the built-in `scroll` event and the `generate_lead` key event. The new events do not record form contents or session recordings, and the homepage disables Google Analytics transmission on localhost.

## Deploy

### Vercel (fastest)
```bash
cd reflection-media-site
npx vercel
```
Follow the prompts. First deploy gives you a `*.vercel.app` URL; add a custom domain in the Vercel dashboard.

### Netlify (drag & drop)
1. Go to https://app.netlify.com/drop
2. Drag the `reflection-media-site` folder onto the page.
3. Done. Add a custom domain from the site's settings.

### GitHub Pages
1. Create a new GitHub repo.
2. Upload the contents of `reflection-media-site/` (not the folder itself — the files inside).
3. Settings → Pages → Source: `main` branch, `/ (root)`.
4. Live at `https://<user>.github.io/<repo>/`.

### Plain server / cPanel / S3 / any static host
Upload the folder. Point the domain at it. That's it. No build, no Node, no env vars.

## Local preview before deploy

From inside the folder:

```bash
python3 -m http.server 8080
```

Open http://localhost:8080 — opens with the same path resolution the deployed site uses.

## Editing tips

- All copy lives in `index.html` — search for the heading you want to change.
- Colors are CSS variables at the top: `--black`, `--ivory`, `--ink`. Change once, propagates everywhere.
- The hero loop video ID is in the iframe `src` near the top of `<body>`. Swap the ID to change reels.
- Service tabs, portfolio cards, and circle medallions are all repeated blocks — copy-paste a block to add another.

## Footer info

Reflection Media LLC · +1 (714) 257-5509 · info@reflectionmedia.io · © 2021 Reflection Media · A God fearing business.
