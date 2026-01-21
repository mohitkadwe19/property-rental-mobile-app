# Property Rental Mobile App Architecture

## Overview

This React Native (Expo) mobile application provides a complete property rental platform with role-based access for customers, property owners, and administrators.

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Persistence**: AsyncStorage
- **Images**: expo-image

## Project Structure

```
property-rental-mobile/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab-based navigation
│   │   ├── _layout.tsx    # Tab navigator with role-based tabs
│   │   ├── index.tsx      # Home/Dashboard screen
│   │   ├── search.tsx     # Property search (customers)
│   │   ├── properties.tsx # Property management (owners/admins)
│   │   ├── bookings.tsx   # Bookings view (all roles)
│   │   ├── users.tsx      # User management (admins)
│   │   └── profile.tsx    # User profile
│   ├── auth/              # Authentication screens
│   │   ├── login.tsx      # Login screen
│   │   └── register.tsx   # Registration screen
│   ├── property/          # Property screens
│   │   ├── [id].tsx       # Property details
│   │   ├── new.tsx        # Create new property
│   │   └── [id]/
│   │       └── edit.tsx   # Edit property
│   ├── booking/           # Booking screens
│   │   ├── [id].tsx       # Booking details
│   │   └── new.tsx        # Create new booking
│   └── _layout.tsx        # Root layout with auth gate
├── src/
│   ├── types/             # TypeScript interfaces
│   │   └── index.ts       # All type definitions
│   ├── services/          # API services
│   │   ├── api.ts         # Axios instance config
│   │   ├── authService.ts # Authentication API
│   │   ├── propertyService.ts # Property CRUD API
│   │   ├── bookingService.ts  # Booking API
│   │   ├── userService.ts     # User management API
│   │   └── index.ts       # Service exports
│   └── stores/            # Zustand stores
│       ├── authStore.ts   # Auth state management
│       ├── propertyStore.ts # Property state
│       ├── bookingStore.ts  # Booking state
│       └── index.ts       # Store exports
└── assets/                # Static assets
```

## User Roles

### Customer

- Browse and search properties
- View property details
- Book properties with availability check
- View and cancel own bookings
- View profile

### Owner

- Dashboard with property/booking statistics
- Create, edit, and delete properties
- View booking requests
- Accept or reject bookings
- View profile

### Admin

- Platform dashboard with analytics
- Manage all properties (approve/reject)
- Manage all users (activate/deactivate)
- View all bookings
- View profile

## State Management

### Auth Store

- User authentication state
- Login/logout functionality
- Session persistence with AsyncStorage
- Auto-initialization on app start

### Property Store

- Property listings (public, owner, admin views)
- CRUD operations
- Search filters
- Property status management

### Booking Store

- Booking listings (customer, owner, admin views)
- Availability checking
- Booking creation
- Status updates (accept, reject, cancel)

## Navigation Flow

```
App Start
    ↓
Auth Check (AsyncStorage)
    ↓
┌─────────────────────────────────────┐
│ Not Authenticated → Auth Screens    │
│   - Login                           │
│   - Register                        │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Authenticated → Tab Navigation      │
│                                     │
│ Customer Tabs:                      │
│   - Home (browse)                   │
│   - Search                          │
│   - Bookings                        │
│   - Profile                         │
│                                     │
│ Owner Tabs:                         │
│   - Dashboard                       │
│   - Properties                      │
│   - Bookings                        │
│   - Profile                         │
│                                     │
│ Admin Tabs:                         │
│   - Dashboard                       │
│   - Properties                      │
│   - Users                           │
│   - Bookings                        │
│   - Profile                         │
└─────────────────────────────────────┘
```

## API Integration

The app connects to a JSON Server backend at `http://localhost:3001`.

### Endpoints

- `POST /users` - Register
- `GET /users` - Login (filtered by email)
- `GET /properties` - List properties
- `POST /properties` - Create property
- `PATCH /properties/:id` - Update property
- `DELETE /properties/:id` - Delete property
- `GET /bookings` - List bookings
- `POST /bookings` - Create booking
- `PATCH /bookings/:id` - Update booking status

## Key Features

### Authentication

- Email/password login
- Role selection during registration (customer/owner)
- Session persistence across app restarts
- Protected route handling

### Property Management

- Full CRUD for property owners
- Image URL support
- Amenities selection
- Location management
- Availability dates
- Property status workflow (pending → approved/rejected)

### Booking System

- Availability checking prevents double-booking
- Date range selection
- Guest count validation
- Price calculation
- Status workflow (pending → confirmed/rejected/cancelled)

### Search & Filtering

- Location-based search
- Price range filtering
- Guest capacity filtering
- Property type filtering
- Amenities filtering

## Running the App

```bash
# Install dependencies
npm install

# Start Expo dev server
npx expo start

# Start JSON Server (separate terminal)
npx json-server db.json --port 3001
```

## Test Credentials

See `db.json` for pre-seeded user accounts. Default test users:

- Customer: customer@test.com / password
- Owner: owner@test.com / password
- Admin: admin@test.com / password
