# RealTravo Web

Website version of the RealTravo app. Same Supabase project, same brand green (#07610a) and logo.

## Run it locally
1. Install Node 18+.
2. `cp .env.example .env` and paste the same Supabase URL and anon key your app uses.
3. `npm install`
4. `npm run dev` (open http://localhost:5173)

## Deploy with GitHub and Vercel
1. Create a new GitHub repository and push this folder to it:
   `git init`, `git add .`, `git commit -m "RealTravo web"`, `git branch -M main`,
   `git remote add origin https://github.com/YOUR-NAME/realtravo-web.git`, `git push -u origin main`.
   (`.env` is ignored by git, so your keys are not uploaded.)
2. In Vercel choose Add New > Project, import the repository. Vercel detects Vite on its own.
3. Before deploying, open Environment Variables and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   Use the same values as in `.env`, then click Deploy.
4. In Supabase > Authentication > URL Configuration, set Site URL to your Vercel address (for example `https://realtravo-web.vercel.app`) and add it, plus your custom domain if you have one, to Redirect URLs.
5. Every push to `main` deploys again automatically. `vercel.json` makes page refresh and direct links work (e.g. /explore, /admin).

If you change an environment variable in Vercel, redeploy so the build picks it up.

## What is included
Home and Explore share the same landing page with search and category filtering. Also included: listing detail with booking, Sign in / Sign up, My trips (pending, upcoming, past, pay, cancel), Wallet, Host dashboard (accept/decline bookings, show/hide listings), and Admin (home, listing review, host registrations, host payouts, admin users and page permissions). Admin pages show only what each admin's permissions allow, enforced by your database policies.

## Check these against your database
- Payment: My trips calls your `init-payment` edge function with `{ booking_id }` and expects `authorization_url` or `url` back. Edit `src/pages/MyTrips.jsx` if yours differs.
- Option names: listing options show `name`, `label` or `title` from `listing_prices`. Change `priceName` in `ListingDetail.jsx` if your column is different.
- Booking insert uses `user_id, listing_id, start_date, end_date, guests, adults, total, contact_email, contact_phone`. Add any other required columns your bookings table has.

## Not yet ported
Admin pages for trips, vehicles, destinations, countries, cities, regions, airports, drop-offs, host IDs, fees, legal and settings; listing creation/editing (ListingForm), QR scanning, custom trips, airport transfers, chat, reviews, maps. Say which to build next.
