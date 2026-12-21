# Muhammad Umar | Full Stack Developer & Linux Administrator

[Live portfolio](https://muhammad-umar-portfolio.mereaisle256.chatgpt.site)

Client case studies covering server recovery, online stores, migrations and business automation. The site includes a searchable project gallery, client reviews and a contact form that opens a WhatsApp draft.

## Run locally

Use Node.js 20 or later. No npm install is required.

```sh
node build.mjs
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080. Rebuild after editing the source.

## Project structure

- `home.html` contains the homepage template.
- `app.js` holds project data, services and interactions.
- `style.css` controls layout, animations and reduced motion.
- `reviews.js` contains testimonials.
- `assets/` holds images and the résumé.
- `build.mjs` generates the static pages, search metadata and sitemap in `dist/`.

## Deployment

Vercel reads the build command and output directory from `vercel.json`. Set `SITE_URL` to the production domain when deploying elsewhere.
