# Routeshare

Routeshare is a React Native frontend for a carpooling app built with Expo and React Navigation. This repository is frontend-only for now, with a mocked Axios-powered data layer so it is straightforward to swap in a real Node.js, Express, and MongoDB backend later.

## Features

- Splash screen with a timed, session-aware redirect
- Login and registration with profile photo upload
- Ride feed with pull-to-refresh and pagination-ready loading
- Search by route and date with reusable ride cards
- Post-a-ride flow with date, time, seats, trunk space, price, and notes
- WhatsApp-style chat screen
- Notifications tab with unread badge
- Editable profile with logout confirmation and posted rides list
- AsyncStorage session persistence
- Expo Notifications setup for local push-style alerts during mocked chat replies

## Stack

- Expo + React Native
- React Navigation native stack + bottom tabs
- Axios
- AsyncStorage
- Expo Notifications
- Expo Image Picker
- `@expo/vector-icons`

## Project structure

```text
api/           Axios client and mock endpoints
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

## Demo notes

- The seeded login uses `sana@routeshare.app` with any password.
- API calls are mocked, but each module inside `api/` is structured so it can be replaced with real Axios requests later.
