# Snoot Club

Website for a small dog grooming studio: services and prices by dog size, contact details and hours, and an
appointment request flow that staff confirm by hand.

Built with MongoDB, Express, React (Vite) and Node. Deploys to Vercel as static files plus one serverless function.

## What's in it

- **Services & prices**: every service with a size switcher (S / M / L / XL), what's included, add-ons and policies.
- **Three booking forms**, all on `/book`:
  - service + dog size + preferred date
  - service + preferred groomer + preferred date
  - service + breed + drop-off or pickup time (+ date)
- **Request status**: customers get a code like `SC-7KQ2MD` and can check it at `/status` with their email.
- **Staff dashboard** at `/staff`: password sign-in, filter requests, confirm or decline with a time and a note.

Requests are never auto-confirmed. Everything lands as `pending` until someone on the team confirms it.

## Project layout

```
api/            Vercel function entry, wraps the Express app
server/         Express app, Mongoose model, routes, validation, tests
shared/         catalog.js (services, prices, team, hours) and business.js (contact details)
client/         React app (Vite)
scripts/        hash-password helper
```

Prices, services, groomers and opening hours all live in `shared/catalog.js`. The API validates against the same
file the site renders from, so there's one place to edit. Contact details are in `shared/business.js`.

## Running locally

Needs Node 22+ and a MongoDB you can reach (local or Atlas).

```bash
npm install
npm --prefix client install
cp .env.example .env        # then fill it in, see below
npm run dev                 # API on :4000
npm run dev:client          # site on :5173, proxies /api to :4000
```

Quick local Mongo with Docker:

```bash
docker run -d --name snootclub-mongo -p 127.0.0.1:27019:27017 mongo:7
# MONGODB_URI=mongodb://127.0.0.1:27019/snootclub
```

### Environment variables

| Name                  | What it is                                                     |
| --------------------- | -------------------------------------------------------------- |
| `MONGODB_URI`         | Mongo connection string                                        |
| `SESSION_SECRET`      | 32+ random characters, signs the staff session cookie          |
| `STAFF_PASSWORD_HASH` | bcrypt hash of the staff password: `npm run hash-password -- "…"` |

## Tests

```bash
npm test
```

Covers request validation: each booking flow, bad dates, markup in text fields, Mongo operator injection and the
spam honeypot.

## Deploying (Vercel)

1. Import the repo in Vercel. `vercel.json` already sets the build, output folder, rewrites and security headers.
2. Add the three environment variables above in Project Settings → Environment Variables.
3. If you use MongoDB Atlas, allow Vercel to connect (Network Access → `0.0.0.0/0`, or Vercel's static IPs on paid
   plans) and use a database user that only has access to this database.

Unknown URLs return a real 404. `/staff` and `/api` are excluded in `robots.txt`.

## Security notes

- All input is validated server-side with zod against the catalog. Free-text name fields reject markup.
- Mongoose `sanitizeFilter` is on, so `{"$ne": null}` style payloads can't reach a query.
- Rate limits on booking submissions, status lookups and staff sign-in.
- Staff session is an `httpOnly`, `SameSite=Strict`, `Secure` (in production) cookie scoped to `/api`.
- Status lookups need both the code and the matching email, and give the same answer for either being wrong.
- Errors are logged server-side only; clients get a short message.
- CSP, HSTS, `X-Frame-Options` and friends are set in `vercel.json`; `helmet` covers the API responses.

## Before going live

- Replace the contact details in `shared/business.js` and the team in `shared/catalog.js` with real ones.
- Check the prices and policy copy match how the studio actually works.
- The in-memory rate limiter resets when a serverless instance is recycled. If spam becomes a problem, move it to a
  shared store (Upstash Redis works well with Vercel).
