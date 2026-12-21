# Muhammad Umar — Next.js portfolio

The public website, dashboard and API run together. Node.js 24 is required. All 53 projects, four services, four skill entries, five platforms and 30 reviews are included. The first database connection creates the table and seeds it once. Restarting or deploying a new build preserves saved edits.

## Start locally on Windows, macOS or Linux

Open the extracted folder in a terminal and run the following commands.

```sh
npm ci
node setup.mjs
npm run dev
```

Open [the portfolio](http://localhost:3000/) and [the dashboard](http://localhost:3000/admin/). Read ADMIN_PASSWORD from the newly created private .env.local file. The setup command deliberately refuses to overwrite an existing file. If you change any environment variable, restart the server.

Local development uses SQLite at .data/site.sqlite when DATABASE_URL is blank. Stop the process before copying .data for a backup. For a production build run npm run build followed by npm start. Avoid using the same database for development and production.

## Publish on Vercel

1. Create a PostgreSQL project, for example at [Neon](https://neon.com/). Choose a region near your deployment and copy the **pooled** connection string with SSL enabled. Use a dedicated database and a role that can create and update tables in it. No manual SQL import is required.
2. In your existing GitHub project, use a new branch. Replace the old static project with the **contents** of this folder at the repository root, including package.json, package-lock.json, pages, public, components, styles, lib and vercel.json. Keep the root assets folder. Next config copies it into public during startup. Never add .env.local, node_modules, .next or .data. Keep the old version available for rollback.
3. Open the Vercel project settings. Choose **Next.js**, Node.js **24.x**, root directory **./**. Clear the previous static overrides for install, build and output directory. In particular, remove dist and node build.mjs. This project specifies npm run build and the Next.js preset in vercel.json.
4. Add the environment variables below to Vercel before deploying. Use fresh production credentials. Use separate storage and credentials for preview builds or keep preview writes disabled. The project works without a paid geocoding plan if you leave the optional key empty, but it will not resolve street addresses.
5. Deploy the branch as a preview. Check the homepage, /admin/, one project, the contact form, inbox and consent controls. Confirm that your test message survives a redeploy. Then merge to main. Check the production canonical domain and submit /sitemap.xml in Google Search Console. If you change SITE_URL or another variable, redeploy.

| Variable | Value |
| --- | --- |
| SITE_URL | Public origin, for example https://muhammad-umar-portfolio-chi.vercel.app with no path. Set the custom domain when you switch. |
| DATABASE_URL | Pooled PostgreSQL connection string from your provider. Vercel never uses local SQLite. |
| ADMIN_PASSWORD | A unique, randomly generated password of 14 or more characters. This is one owner account. |
| SESSION_SECRET | Independent random secret of at least 32 characters. Changing it revokes existing sign-ins. |
| CRON_SECRET | Another independent secret for daily cleanup. The included Vercel schedule calls /api/retention/ daily at 04:00 UTC. |
| GEOAPIFY_API_KEY | Optional server-side key from [Geoapify](https://myprojects.geoapify.com/) for reverse geocoding. Set a usage limit. Never use a NEXT_PUBLIC_ prefix. |

Generate a fresh value for each private secret using a password manager or by running this command separately for each value.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Do not send credentials in chat or publish them in GitHub. The dashboard requires cookies and production HTTPS. When DATABASE_URL is missing on Vercel, the portfolio renders the bundled content, WhatsApp remains available and data collection, form storage and dashboard writes stay disabled. A broken database connection must be corrected at the provider or in Vercel.

## Manage the portfolio

- Use **Site & SEO** for the identity, browser and share titles, social image, description, logo icon, accent color and résumé URL. For an updated PDF, use a public HTTPS URL or replace public/assets/resume.pdf before deployment.
- Use **Navigation** for section order, headings and visibility. Removing a section hides its associated items without erasing them. Add its key again to restore it. **Hero** supports several entries. Put each rotating phrase on its own line.
- Each content collection supports adding, editing, reordering, hiding and deleting. Saves take effect on the next page request. Site settings are a single editable record. Refresh if someone else saved from another tab. Deleting a record or media file is permanent. Check links before changing a slug, removing a platform or hiding a project.
- Use **Media library** for PNG, JPEG and WebP files up to 2 MB. Uploaded images are public by URL. Use only approved public content. Copy a media URL into an image field or add it to a gallery. Original bundled files remain in public/assets. Database uploads are separate from Git.
- **Inbox** stores submissions, supports search, status changes, email reply links, CSV export and deletion. Email replies open your email app. The app does not send notifications automatically. WhatsApp opens an external conversation and does not import messages.
- **Visitors** shows opt-in page views, project, résumé and contact events. Use Refresh for current figures. It lists the latest 1,000 events. The overview counts tab sessions rather than distinct human visitors. A location event displays coordinates, estimated accuracy and, with a configured provider, a nearby address and map link. An external map link shares the coordinates with OpenStreetMap when opened. A location is never proof of a person's address.
- Analytics are off until accepted. The optional location action requests one reading on HTTPS or localhost. No background polling. The share action also enables analytics. Declining location does not block content. Privacy & location in the footer allows deletion of this tab’s analytics before closing it. Test decisions with fresh private windows. A provider error leaves the point available without an address. New keys apply to future readings.
- Automatic cleanup removes visits after 30 days and messages after 180 days on the next cleanup run. Rate limits use temporary keyed hashes rather than saving IPs in the visitor dashboard. Your host, database backups and geocoding provider may have separate retention. Keep exports private, review the privacy copy before launch and configure provider backups. The JSON export contains site content only. Back up the database separately for media, leads and other records.
- The sitemap includes visible project and service pages. Public pages render on the server with canonical, Open Graph, Twitter and JSON-LD metadata. Preview deployments request no indexing. Admin content is protected by server-side API checks. If you change the domain, update SITE_URL and redeploy.

## Project structure

- pages/[[...route]].js renders the homepage and dynamic detail pages.
- pages/admin.js contains the owner dashboard.
- pages/api handles authentication, data access and retention.
- lib/db.js manages PostgreSQL and local SQLite. lib/schema.js validates content.
- lib/seed.json supplies first-run content. Edits to this file do not overwrite an existing database.
- components/Privacy.js manages opt-in tracking. styles contains public and dashboard CSS.
