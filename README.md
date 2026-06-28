# Routeshare

Routeshare is a React Native carpooling app built with Expo and React Navigation, paired with a Node.js backend in [`backend/`](backend/).

## Features

- Splash screen with a timed, session-aware redirect
- Login and registration with profile photo upload
- Ride feed with pull-to-refresh and pagination-ready loading
- Search by route and date with reusable ride cards
- Post-a-ride flow with date, time, seats, trunk space, price, and notes
- Inbox screen with conversation summaries, unread counts, and live updates
- Ride details screen with route map, distance, ETA, and navigation support
- WhatsApp-style chat screen
- Notifications tab with unread badge
- Editable profile with logout confirmation and posted rides list
- Cookie-based auth with access and refresh tokens
- Real-time chat and inbox updates over Socket.IO
- Express + MongoDB + Mongoose backend
- Expo Notifications setup for live message alerts

## Stack

- Expo + React Native
- React Navigation native stack + bottom tabs
- Axios
- Expo Notifications
- Expo Image Picker
- `@expo/vector-icons`
- Node.js + Express
- MongoDB + Mongoose
- Socket.IO

## Project structure

```text
api/           Axios client and backend API wrappers
components/    Shared UI building blocks
constants/     Theme tokens and storage keys
context/       App-wide state and actions
navigation/    Root stack and bottom tabs
screens/       Feature screens
services/      Expo notifications setup
types/         Shared TypeScript types
utils/         Formatting helpers
```

## Run locally

```bash
npm install
npm start
```

## Backend

The production backend lives in [`backend/`](backend/). It uses Express, MongoDB, Mongoose, JWT cookies, refresh tokens, rate limiting, Swagger docs, and Socket.IO.

```bash
cd backend
npm install
npm run dev
```

The backend can also fall back to an in-memory MongoDB instance when a local server is not available.

The app auto-detects your development machine from Expo when you scan the QR code on a phone. If you need to override it, set `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_REALTIME_URL` to your computer's LAN IP.

## Production readiness

Run the full local gate before shipping:

```bash
npm run check
npx expo-doctor
```

Production backend deployments must set real values for:

- `MONGODB_URI`
- `CLIENT_ORIGIN`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `COOKIE_SECURE=true`
- `UPLOAD_STORAGE=cloudinary`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `MAP_PROVIDER=google` with `GOOGLE_MAPS_API_KEY`, or `MAP_PROVIDER=mapbox` with `MAPBOX_ACCESS_TOKEN`
- `API_PUBLIC_URL`

For mobile production builds, set:

- `EXPO_PUBLIC_API_URL`
- `EXPO_PUBLIC_REALTIME_URL` if it differs from the API origin

The backend includes a production Dockerfile and a `docker-compose.yml` for a MongoDB-backed deployment baseline.

## Notes

- The login screen expects a real account created through the backend.
- The app now uses cookies for session persistence instead of AsyncStorage tokens.
- In development, the backend seeds a demo rider account at `sana@routeshare.app` with password `password123`.
- Phone testing works best when the phone and computer are on the same Wi-Fi network.
