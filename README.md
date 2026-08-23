# RouteShare

## About

RouteShare is a React Native mobile application for ride sharing and carpooling. It is built for riders who want to find available trips and drivers who want to post rides, manage seats, and chat with passengers in real time.

The app includes a full mobile frontend and a production-ready Express + MongoDB backend. Authentication, ride posting, location search, ride details, inbox, chat, notifications, uploads, blocking, reporting, and realtime updates are all handled by the project.

Core flow:

```text
User Action -> Mobile App -> Express API -> MongoDB -> Instant UI Update -> Socket.IO Realtime Updates
```

## Features

Authentication - Sign up, sign in, refresh tokens, HTTP-only cookie sessions, logout, forgot password, and reset password.

Home Feed - Browse available rides, refresh the feed, open ride details, and see unread inbox counts.

Ride Posting - Drivers can post rides with origin, destination, departure time, seats, luggage space, price, and notes.

Location Search - Users can type locations manually, search suggestions, use current location, and store exact coordinates.

Ride Details - View driver starting point, destination, route preview, distance, ETA, departure time, and open navigation.

Search - Search rides by route and date.

Inbox - Conversation list with unread counts, last message preview, and live updates.

Chat - Realtime rider-driver and admin-user messaging with Socket.IO.

Chat Safety - Read receipts, typing indicators, attachments, block user, unblock user, and report user.

Notifications - Notification list with unread counts and mark-as-read support.

Profile - Edit profile, upload profile photo, view your posted rides, delete your own rides, and logout.

Backend API - Clean Express backend with validation, rate limiting, logging, Swagger docs, and modular architecture.

## Tech Stack

| Area             | Technology                                     |
| ---------------- | ---------------------------------------------- |
| Mobile framework | React Native 0.81.5                            |
| App platform     | Expo SDK 54                                    |
| Language         | TypeScript                                     |
| Navigation       | React Navigation                               |
| API client       | Axios                                          |
| Realtime client  | Socket.IO Client                               |
| Maps             | React Native Maps, Google Maps navigation URLs |
| Location         | Expo Location                                  |
| Media            | Expo Image Picker                              |
| Notifications    | Expo Notifications                             |
| Backend          | Node.js, Express                               |
| Database         | MongoDB                                        |
| ODM              | Mongoose                                       |
| Realtime backend | Socket.IO                                      |
| Auth             | JWT, HTTP-only cookies, refresh tokens         |
| Validation       | Zod                                            |
| Logging          | Pino                                           |
| API docs         | Swagger                                        |
| Uploads          | Multer local uploads, Cloudinary-ready         |

## Architecture Rules

The mobile app should use the API layer in `api/` instead of calling backend routes directly inside screens.

App-wide user, ride, chat, inbox, and notification state should stay in `context/AppContext.tsx`.

Backend modules should follow the route -> controller -> service -> repository -> model pattern.

MongoDB documents use Mongoose models from `backend/src/models`.

Authenticated backend routes should use `requireAuth`.

Request payloads should be validated with Zod schemas before reaching services.

Realtime chat should go through Socket.IO events and the conversation service, not direct database writes.

Ride posts should store both readable addresses and coordinates.

Production builds should not use localhost API URLs, weak JWT secrets, or local upload storage.

## Database

The backend uses MongoDB with Mongoose.

Main collections/models:

- users
- rides
- bookings
- conversations
- messages
- notifications
- blockedusers
- reports
- refreshtokens
- passwordresettokens

Ride location fields:

- originLatitude
- originLongitude
- destinationLatitude
- destinationLongitude
- originAddress
- destinationAddress

## Project Structure

```text
routeshare/
|-- api/                         Frontend API clients
|-- assets/                      Images, icons, and app assets
|-- components/                  Shared React Native components
|-- constants/                   Theme values and constants
|-- context/                     App state and actions
|-- hooks/                       Shared hooks
|-- navigation/                  Root stack and bottom tab navigation
|-- screens/
|   |-- auth/                    Login, register, forgot/reset password
|   |-- chat/                    Inbox and chat screens
|   `-- main/                    Home, search, post ride, ride details, profile, notifications
|-- services/                    Notifications and realtime services
|-- types/                       Shared TypeScript types
|-- utils/                       Runtime URLs and helper utilities
|-- backend/
|   |-- src/
|   |   |-- config/              Env and Swagger config
|   |   |-- lib/                 MongoDB, logger, seed helpers
|   |   |-- middleware/          Auth, validation, errors, rate limiting
|   |   |-- models/              Mongoose models
|   |   |-- modules/             Auth, rides, maps, chat, notifications, uploads
|   |   |-- realtime/            Socket.IO server and event bridge
|   |   |-- services/            Email and push notification services
|   |   `-- utils/               Token, cookie, route, and serialization helpers
|   |-- Dockerfile
|   `-- package.json
|-- docker-compose.yml
|-- app.json
|-- eas.json
`-- package.json
```

## Getting Started

### Requirements

- Node.js 22 or newer
- npm
- Expo Go for mobile testing
- MongoDB, or Docker, or the backend development fallback
- Git

Optional:

- Google Maps API key or Mapbox access token
- Cloudinary account for production uploads
- SMTP email account for password reset emails
- EAS CLI for APK/build generation

## Install

Install frontend dependencies:

```powershell
npm install
```

Install backend dependencies:

```powershell
cd backend
npm install
```

## Environment

Create the backend environment file:

```powershell
cd backend
Copy-Item .env.example .env
```

Important backend variables:

```env
NODE_ENV=development
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/routeshare
CLIENT_ORIGIN=http://localhost:8081
JWT_ACCESS_SECRET=replace-with-at-least-32-characters-access-secret
JWT_REFRESH_SECRET=replace-with-at-least-32-characters-refresh-secret
COOKIE_SECURE=false
MAP_PROVIDER=google
GOOGLE_MAPS_API_KEY=
MAPBOX_ACCESS_TOKEN=
UPLOAD_STORAGE=local
API_PUBLIC_URL=http://localhost:4000
```

For phone testing, create `.env` in the project root if automatic LAN detection does not work:

```env
EXPO_PUBLIC_API_URL=http://YOUR-LAPTOP-LAN-IP:4000/api
EXPO_PUBLIC_REALTIME_URL=http://YOUR-LAPTOP-LAN-IP:4000
```

Example:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.20:4000/api
EXPO_PUBLIC_REALTIME_URL=http://192.168.1.20:4000
```

Do not commit real production secrets.

## Run

Start the backend:

```powershell
cd backend
npm run dev
```

Start the mobile app in another terminal:

```powershell
npx expo start --go --lan
```

Scan the QR code with Expo Go.

Backend URL:

```text
http://localhost:4000
```

Swagger docs:

```text
http://localhost:4000/docs
```

## Demo Users

When the development database is empty, the backend seeds demo data.

| Role   | Email                    | Password      |
| ------ | ------------------------ | ------------- |
| Rider  | `sana@routeshare.app`    | `password123` |
| Driver | `ahmad@routeshare.app`   | `password123` |
| Admin  | `support@routeshare.app` | `password123` |

## Useful Scripts

Frontend:

```powershell
npm start
npm run android
npm run ios
npm run web
npm run lint
npm run typecheck
```

Backend:

```powershell
npm --prefix backend run dev
npm --prefix backend run build
npm --prefix backend run start
npm --prefix backend run lint
npm --prefix backend run test
```

Full project check:

```powershell
npm run check
```

## Key Screens

| Area      | Screen                                           |
| --------- | ------------------------------------------------ |
| Splash    | Splash screen                                    |
| Auth      | Login, Register, Forgot Password, Reset Password |
| Main      | Home, Search, Post Ride, Notifications, Profile  |
| Ride      | Ride Details                                     |
| Messaging | Inbox, Chat                                      |

## Key API Routes

| Area          | Routes                                                                                                                           |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Auth          | `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout`, `/api/auth/me`                                 |
| Password      | `/api/auth/forgot-password`, `/api/auth/reset-password`                                                                          |
| Rides         | `/api/rides`, `/api/rides/search`, `/api/rides/mine`, `/api/rides/:id`                                                           |
| Conversations | `/api/conversations`, `/api/conversations/:id/messages`                                                                          |
| Chat Actions  | `/api/conversations/:id/read`, `/api/conversations/:id/block`, `/api/conversations/:id/unblock`, `/api/conversations/:id/report` |
| Maps          | `/api/maps/suggestions`, `/api/maps/resolve`, `/api/maps/route-hints`                                                            |
| Notifications | `/api/notifications`, `/api/notifications/read-all`                                                                              |
| Uploads       | `/api/uploads`                                                                                                                   |

## Realtime Events

Client to server:

- conversation:join
- conversation:leave
- message:send
- message:read
- typing:start
- typing:stop

Server to client:

- message:new
- message:read
- typing:update
- inbox:conversation-updated
- inbox:unread-counts
- notification:new

## Maps Setup

For production, configure Google Maps:

```env
MAP_PROVIDER=google
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

Or Mapbox:

```env
MAP_PROVIDER=mapbox
MAPBOX_ACCESS_TOKEN=your_mapbox_access_token
```

In development, the backend can use an OpenStreetMap/Nominatim fallback when no Google or Mapbox key is configured.

## Docker

Run backend and MongoDB with Docker Compose:

```powershell
docker compose up --build
```

## Build APK

Build an internal Android APK with EAS:

```powershell
npx eas build -p android --profile preview
```

Set production API URLs before building for production:

```env
EXPO_PUBLIC_API_URL=https://your-api-domain.com/api
EXPO_PUBLIC_REALTIME_URL=https://your-api-domain.com
```

## Development Guidelines

Keep screens focused on UI and user interaction.

Keep API calls inside `api/` files.

Keep shared app state inside `context/AppContext.tsx`.

Use backend services for business logic.

Use repositories for database access.

Validate backend input with Zod.

Use Socket.IO for realtime chat and inbox changes.

Keep mobile layouts safe for keyboard, status bar, and Android navigation buttons.

Test phone networking with the laptop LAN IP, not localhost.

Use real production services for deployed builds: hosted MongoDB, secure cookies, Cloudinary, SMTP, and Google Maps or Mapbox.

## Troubleshooting

`npn` is not recognized:

```powershell
npm run dev
```

Missing JWT secrets:

```powershell
cd backend
Copy-Item .env.example .env
```

Phone network error:

```env
EXPO_PUBLIC_API_URL=http://YOUR-LAPTOP-LAN-IP:4000/api
EXPO_PUBLIC_REALTIME_URL=http://YOUR-LAPTOP-LAN-IP:4000
```

Then restart Expo:

```powershell
npx expo start --go --lan --clear
```

MongoDB connection refused:

```env
AUTO_START_LOCAL_MONGO=true
```

Or start MongoDB manually / use Docker Compose.

Expo Go push notification warning:

Expo Go does not support full Android remote push notifications on newer Expo SDKs. Use a development build or production build for real push notification testing.

## Production Checklist

- Use hosted MongoDB
- Set strong JWT secrets
- Set `COOKIE_SECURE=true`
- Set correct `CLIENT_ORIGIN`
- Set `API_PUBLIC_URL`
- Configure Google Maps or Mapbox
- Use Cloudinary for uploads
- Configure SMTP for password reset
- Set production frontend API URLs
- Run `npm run check`
- Test on a real mobile build

## Developer

Said Ahmad
contac :+923336613999

## License
