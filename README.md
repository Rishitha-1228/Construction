# Aethel & Form: React + Vite website

Aethel & Form pages (hero, interiors, before/after, projects, studio, estimator, consultation popup) combined with the Tapaswi sections (3D house tour, live tracking, material studio, booking, map, contact).

- Aethel & Form code: `src/AethelForm.jsx`, `src/aethel.css`, photos in `src/afImages.js` (remote link first, `public/images/` as offline backup).

React + Vite + Lucide + Three.js (3D apartment build).

## Run in VS Code

```
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the built site
```

## Edit content

Everything visitors read, every image and every link is in `src/content.js`.
Brand colours are CSS variables at the top of `src/styles.css`.

- Photos: stock Unsplash by default (needs internet). Put your own in `public/images/` and use `'/images/name.jpg'`.
- Counters: years is calculated; set `STATS.projects` and `STATS.clients` to real numbers to show them.
- Testimonials: add real ones to `TESTIMONIALS` and the slider appears.
- Contact: fill `CONTACT` and `SOCIAL`; empty values are hidden.

## Connect the enquiry form to your backend

```
copy .env.example .env     # macOS/Linux: cp .env.example .env
```

Set `VITE_API_URL` (and `VITE_ENQUIRY_PATH` if your route differs). The form POSTs JSON:
`{ name, phone, email, projectType, message }`. Your server must allow CORS from `http://localhost:5173`.
Without `VITE_API_URL` the form falls back to WhatsApp or email if those are set in `CONTACT`.

## Optional: your own build animation
Copy your `ApartmentBuild.jsx` into `src/components/`. It shows up automatically in the "Build" section (no code change needed).

## Live construction tracking
Customers enter a project code in the "Live construction tracking" section. Try `TIP-DEMO`.
Add real projects in `src/tracking.js` (stages with progress %, photos/videos, upcoming activities, expected date),
or set `VITE_API_URL` and serve the same JSON from `GET /api/tracking/:code`.
Note: data in `tracking.js` ships with the website and is visible to anyone, so use a backend with login for private projects.

## Material selection studio
Edit items, prices, quality ratings and swatches in `src/materials.js` (current prices are SAMPLE values).
Favourites and quantities are saved in the browser; "Save to project" stores them under the project code and, if `VITE_API_URL` is set,
POSTs `{ favs, qty, savedAt }` to `/api/projects/:code/materials`. "Send to our team" uses the same WhatsApp/email/API route as the enquiry form.
