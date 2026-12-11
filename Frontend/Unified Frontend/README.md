# Local Service Booking Platform — Integrated Frontend

This is the updated shared React/Vite frontend from the supplied Member 4 ZIP, connected to the backend routes in the supplied Backend ZIP.

## Run the backend
1. Open the backend folder in a separate VS Code window.
2. Install dependencies with `npm install`.
3. Create the backend `.env` using the backend team's own MongoDB URI and JWT secret. Never commit this file.
4. Run `npm run dev` (or `npm start`).

The backend `server.js` listens on port `3002` by default and enables CORS for `http://localhost:5173`.

## Run the frontend
1. Open this frontend folder.
2. The included `.env` sets `VITE_API_BASE_URL=http://localhost:3002/api`.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:5173`.

Restart Vite after changing `.env`.

## Authentication notes
- Login calls `POST /auth/login`.
- Registration calls `POST /auth/register`. The backend creates a customer role by default; it does not accept a role in registration.
- The returned JWT is stored under `token` in localStorage.
- The app calls `GET /auth/me` on startup and sends `Authorization: Bearer <token>` for protected requests.
- A protected API 401 clears the token and returns the user to the login route.
- Provider and admin accounts must already exist with those backend roles; this frontend does not provide a role escalation or provider/admin registration bypass.

## Backend route coverage
All routes below were confirmed in the supplied backend source:
- Auth: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- Public services: `GET /services`, `GET /services/:id`, `GET /services/:id/providers`
- Customer bookings: `POST /bookings`, `GET /bookings/my`, `PATCH /bookings/:id/cancel`
- Reviews: `POST /reviews`, `GET /reviews/provider/:providerId`
- Provider: `POST /providers/profile`, `GET /providers/profile`, `PUT /providers/profile`
- Provider bookings: `GET /bookings/provider`, `PATCH /bookings/:id/status`
- Admin users: `GET /admin/users`, `PATCH /admin/users/:id/block`, `PATCH /admin/users/:id/status`
- Admin providers: `GET /admin/providers`, `PATCH /admin/providers/:id/verify`
- Admin services: `GET /admin/services`, `POST /admin/services`, `PUT /admin/services/:id`, `DELETE /admin/services/:id`
- Admin bookings: `GET /admin/bookings`

The frontend base URL includes `/api`; endpoint functions use route paths relative to that base.

## Known backend contract limitations (not fabricated in the frontend)
- There is no dashboard statistics endpoint. Dashboard figures are derived from the live user/provider/booking collections returned by existing admin endpoints; provider figures are derived from provider bookings.
- There is no admin profile update endpoint. Admin profile is displayed from `/auth/me`.
- Provider profile update accepts `experience`, `description`, `location`, `services` (array of existing Service IDs), and `price`. Contact details are read from populated `userId`; the provider profile controller does not update user phone/email.
- Provider booking transitions enforced by backend: `pending -> accepted`, `pending -> rejected`, and `accepted -> completed`.
- Provider services are managed by selecting existing service IDs in the provider profile. No separate provider-specific service CRUD route exists.
- Service schema fields are `name`, `description`, `category`, and optional `image`. Admin service UI uses those exact fields.

## Security
- Frontend `.env` contains only the public API base URL. Do not place JWT secrets, MongoDB credentials or passwords in frontend environment variables.
- The backend ZIP contained a `.env`; it was intentionally not copied into this frontend ZIP. Keep backend credentials private and rotate them if they were accidentally shared outside your team.
- `node_modules`, `.git`, and OS metadata are not included in this ZIP.

## Testing checklist
Test using real backend accounts and a running MongoDB-backed backend:
1. Customer register -> login -> browse services -> choose verified provider -> create booking.
2. Provider login -> load booking list -> accept/reject pending booking -> complete accepted booking.
3. Customer loads own bookings -> cancels pending/accepted booking -> submits review for completed booking.
4. Admin login -> load users/providers/services/bookings -> block/unblock and activate/deactivate users -> verify/unverify provider -> create/edit/delete service.
5. Test expired/invalid JWT, role mismatch, server unavailable, empty API collections, validation errors, and mobile widths.

## Note about the supplied source archive
The supplied Member 4 frontend archive did not include customer pages or an authentication flow. Those were added to the same React app to support the customer and authentication APIs. Existing dashboard styling and layout CSS were retained and extended for feedback/auth/customer screens.
