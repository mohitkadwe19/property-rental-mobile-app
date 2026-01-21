# Property Rental Mobile App

A React Native mobile application for property rental management built with Expo SDK 54.

## Features

### Customer Features

- Browse and search properties with filters (location, dates, price, guests, amenities)
- View property details with multiple images
- Book properties with date selection
- View and manage bookings (cancel pending/confirmed bookings)
- Pagination support for large property lists

### Property Owner Features

- Add new properties with images and amenities
- Manage property listings (edit, delete)
- Set availability dates
- View and respond to booking requests (accept/reject)
- Dashboard with property statistics

### Admin Features

- Approve/reject property listings
- Activate/deactivate properties and users
- View all users and bookings
- Dashboard with analytics:
  - Total properties, users, bookings, revenue
  - Popular properties (by booking count)
  - Booking trends (monthly chart)

## Tech Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Backend**: JSON Server (mock API)

## Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator

## Installation

1. Clone the repository and navigate to the mobile app:

   ```bash
   cd property-rental-mobile
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the JSON Server (mock backend):

   ```bash
   npm run server
   ```

   This starts the API at `http://localhost:3001`

4. Start the Expo development server:

   ```bash
   npm start
   ```

5. Run on your preferred platform:
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go app for physical device

## Test Credentials

| Role     | Email             | Password |
| -------- | ----------------- | -------- |
| Customer | customer@test.com | password |
| Owner    | owner@test.com    | password |
| Admin    | admin@test.com    | password |

## Project Structure

```
property-rental-mobile/
├── app/                    # Expo Router pages
│   ├── (tabs)/            # Tab navigation screens
│   │   ├── index.tsx      # Home/Dashboard
│   │   ├── search.tsx     # Property search
│   │   ├── bookings.tsx   # Bookings list
│   │   ├── properties.tsx # Property management
│   │   ├── users.tsx      # User management (admin)
│   │   └── profile.tsx    # User profile
│   ├── property/          # Property screens
│   │   ├── [id].tsx       # Property details
│   │   ├── [id]/edit.tsx  # Edit property
│   │   └── new.tsx        # Add new property
│   ├── booking/           # Booking screens
│   │   └── [id].tsx       # Booking details
│   └── auth/              # Authentication screens
├── src/
│   ├── services/          # API service functions
│   ├── stores/            # Zustand state stores
│   └── types/             # TypeScript type definitions
├── db.json                # Mock database for JSON Server
└── package.json
```

## API Endpoints

The app uses JSON Server with the following endpoints:

- `GET/POST /users` - User management
- `GET/POST/PATCH/DELETE /properties` - Property CRUD
- `GET/POST/PATCH /bookings` - Booking management

Pagination supported via `_page` and `_limit` query params.

## Available Scripts

- `npm start` - Start Expo development server
- `npm run server` - Start JSON Server on port 3001
- `npm run ios` - Run on iOS Simulator
- `npm run android` - Run on Android Emulator
- `npm run lint` - Run ESLint

## Environment Configuration

The app connects to the API at `http://localhost:3001` by default. To change this, update the base URL in `src/services/api.ts`.

For physical device testing, replace `localhost` with your machine's IP address.
