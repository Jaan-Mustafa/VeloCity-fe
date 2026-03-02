# VeloCity Frontend

A React-based ride-hailing application frontend built with React 19, TypeScript, and Vite.

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite 7** - Build tool
- **Tailwind CSS 4** - Styling
- **TanStack Query** - Server state management
- **Zustand** - Client state management
- **React Router v7** - Routing
- **Leaflet + OpenStreetMap** - Maps (FREE)
- **Axios** - HTTP client
- **React Hook Form + Zod** - Form handling & validation

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

**Environment Variables** (`.env`):
```env
VITE_API_BASE_URL=http://localhost:8081
```

---

## Route Structure

### Public Routes (No Authentication Required)

| Route | Page | Description |
|-------|------|-------------|
| `/login` | LoginPage | User login with email/phone + password |
| `/register` | RegisterPage | New user registration with role selection |
| `/forgot-password` | ForgotPasswordPage | Request password reset email |

### Protected Routes - Common (All Authenticated Users)

| Route | Page | Description |
|-------|------|-------------|
| `/profile` | ProfilePage | View and edit user profile |
| `/settings` | SettingsPage | App settings, notifications, logout |
| `/settings/password` | ChangePasswordPage | Change account password |
| `/wallet` | WalletPage | Wallet balance, add money, transactions |

### Protected Routes - Rider

| Route | Page | Description |
|-------|------|-------------|
| `/rider` | RiderHomePage | Main booking page with map |
| `/rider/ride/:id` | RideTrackingPage | Track active ride in real-time |
| `/rider/rides` | RideHistoryPage | View past rides history |

### Protected Routes - Driver

| Route | Page | Description |
|-------|------|-------------|
| `/driver` | DriverDashboardPage | Driver dashboard with online toggle |
| `/driver/register` | DriverRegisterPage | Register as a driver |
| `/driver/ride/:id` | DriverActiveRidePage | Manage active ride |
| `/driver/earnings` | DriverEarningsPage | View earnings and stats |

### Special Routes

| Route | Behavior |
|-------|----------|
| `/` | Redirects to `/rider` or `/driver` based on user role |
| `*` | 404 Not Found page |

---

## User Flows

### Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     AUTHENTICATION FLOW                      │
└─────────────────────────────────────────────────────────────┘

┌──────────┐     ┌──────────┐     ┌─────────────────────────┐
│  Start   │────>│  Login   │────>│  Role-based Redirect    │
└──────────┘     │  Page    │     │                         │
                 └──────────┘     │  RIDER  ──> /rider      │
                      │           │  DRIVER ──> /driver     │
                      │           └─────────────────────────┘
                      v
               ┌──────────┐
               │ Register │
               │  Page    │
               └──────────┘
                      │
                      v
               ┌──────────────┐
               │ Select Role  │
               │ RIDER/DRIVER │
               └──────────────┘
                      │
                      v
               ┌──────────────┐
               │   Success    │──────> Auto Login & Redirect
               └──────────────┘
```

---

### Rider Flow

```
┌─────────────────────────────────────────────────────────────┐
│                        RIDER FLOW                            │
└─────────────────────────────────────────────────────────────┘

                         ┌─────────────┐
                         │  /rider     │
                         │  Home Page  │
                         └──────┬──────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
        v                       v                       v
┌───────────────┐      ┌───────────────┐      ┌───────────────┐
│  Book a Ride  │      │  View Rides   │      │    Wallet     │
│               │      │  /rider/rides │      │    /wallet    │
└───────┬───────┘      └───────────────┘      └───────────────┘
        │
        v
┌───────────────────────────────────────────────────────┐
│                    BOOKING FLOW                        │
│                                                        │
│  1. Set Pickup Location (auto-detect or search)        │
│  2. Set Dropoff Location (search)                      │
│  3. View Route & Fare Estimate                         │
│  4. Select Vehicle Type (Standard/Premium/XL)          │
│  5. Request Ride                                       │
│                                                        │
└───────────────────────────────────────────────────────┘
        │
        v
┌───────────────────────────────────────────────────────┐
│              /rider/ride/:id                           │
│              RIDE TRACKING                             │
│                                                        │
│  Status Flow:                                          │
│  ┌──────────┐    ┌──────────┐    ┌─────────────┐      │
│  │REQUESTED │───>│ ACCEPTED │───>│DRIVER_ARRIVED│     │
│  └──────────┘    └──────────┘    └──────┬──────┘      │
│                                         │              │
│       ┌─────────────────────────────────┘              │
│       v                                                │
│  ┌───────────┐    ┌───────────┐                       │
│  │IN_PROGRESS│───>│ COMPLETED │                       │
│  └───────────┘    └───────────┘                       │
│                                                        │
│  Features:                                             │
│  - Real-time driver location on map                    │
│  - Driver info (name, vehicle, rating)                 │
│  - Call/message driver                                 │
│  - Cancel ride option                                  │
│                                                        │
└───────────────────────────────────────────────────────┘
        │
        v
┌───────────────┐
│ Ride Complete │──────> Back to Home
└───────────────┘
```

---

### Driver Flow

```
┌─────────────────────────────────────────────────────────────┐
│                        DRIVER FLOW                           │
└─────────────────────────────────────────────────────────────┘

┌─────────────┐
│  /driver    │
│  Dashboard  │
└──────┬──────┘
       │
       ├── Not Registered? ──> /driver/register
       │                              │
       │                              v
       │                       ┌──────────────┐
       │                       │ Registration │
       │                       │    Form      │
       │                       │              │
       │                       │ - License #  │
       │                       │ - Vehicle    │
       │                       │ - Type       │
       │                       └──────┬───────┘
       │                              │
       │                              v
       │                       ┌──────────────┐
       │                       │  PENDING     │
       │                       │ Verification │
       │                       └──────────────┘
       │
       ├── Status: PENDING ──> Show "Verification in Progress"
       │
       ├── Status: VERIFIED ──> Can Go Online
       │
       v
┌───────────────────────────────────────────────────────┐
│                 DRIVER DASHBOARD                       │
│                                                        │
│  ┌─────────────────────────────────────────────────┐  │
│  │              ONLINE/OFFLINE TOGGLE               │  │
│  │                                                  │  │
│  │    [========= ONLINE =========]  Accepting      │  │
│  │                                  ride requests  │  │
│  └─────────────────────────────────────────────────┘  │
│                                                        │
│  When ONLINE:                                          │
│  - Location is tracked                                 │
│  - Can receive ride requests                           │
│  - Shows today's earnings                              │
│                                                        │
└───────────────────────────────────────────────────────┘
       │
       │ Incoming Ride Request
       v
┌───────────────────────────────────────────────────────┐
│              RIDE REQUEST CARD                         │
│                                                        │
│  ┌─────────────────────────────────────────────────┐  │
│  │  [30s] Timer                         $180       │  │
│  │                                      4.5 km     │  │
│  │  Pickup: 123 Main Street                        │  │
│  │  Dropoff: Airport Terminal 2                    │  │
│  │                                                  │  │
│  │  [  DECLINE  ]        [  ACCEPT  ]              │  │
│  └─────────────────────────────────────────────────┘  │
│                                                        │
└───────────────────────────────────────────────────────┘
       │
       │ Accept
       v
┌───────────────────────────────────────────────────────┐
│              /driver/ride/:id                          │
│              ACTIVE RIDE MANAGEMENT                    │
│                                                        │
│  Step 1: NAVIGATE TO PICKUP                            │
│  ┌─────────────────────────────────────────────────┐  │
│  │  Map with route to pickup location              │  │
│  │  [        I'VE ARRIVED        ]                 │  │
│  └─────────────────────────────────────────────────┘  │
│                           │                            │
│                           v                            │
│  Step 2: WAIT FOR RIDER                                │
│  ┌─────────────────────────────────────────────────┐  │
│  │  Rider info - Call/Message options              │  │
│  │  [        START RIDE          ]                 │  │
│  └─────────────────────────────────────────────────┘  │
│                           │                            │
│                           v                            │
│  Step 3: NAVIGATE TO DROPOFF                           │
│  ┌─────────────────────────────────────────────────┐  │
│  │  Map with route to dropoff location             │  │
│  │  [       COMPLETE RIDE        ]                 │  │
│  └─────────────────────────────────────────────────┘  │
│                           │                            │
│                           v                            │
│  Step 4: RIDE COMPLETED                                │
│  ┌─────────────────────────────────────────────────┐  │
│  │  Ride Completed                                 │  │
│  │  You earned $180                                │  │
│  │  [     BACK TO DASHBOARD      ]                 │  │
│  └─────────────────────────────────────────────────┘  │
│                                                        │
└───────────────────────────────────────────────────────┘
       │
       v
┌───────────────┐
│   /driver     │
│   Earnings    │
│               │
│ - Today       │
│ - This Week   │
│ - This Month  │
│ - Ride List   │
└───────────────┘
```

---

## Component Structure

```
src/
├── api/                          # API services
│   ├── client.ts                 # Axios instance with interceptors
│   ├── auth.api.ts               # Authentication endpoints
│   ├── user.api.ts               # User management
│   ├── driver.api.ts             # Driver operations
│   ├── ride.api.ts               # Ride booking & management
│   ├── wallet.api.ts             # Wallet & transactions
│   └── notification.api.ts       # Notifications
│
├── components/
│   ├── common/                   # Shared UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   ├── Spinner.tsx
│   │   ├── Avatar.tsx
│   │   ├── Badge.tsx
│   │   └── EmptyState.tsx
│   │
│   ├── layout/                   # Layout components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── BottomNav.tsx
│   │
│   ├── map/                      # Map components
│   │   ├── MapView.tsx           # Main map container
│   │   ├── MapMarkers.tsx        # Custom markers
│   │   ├── LocationSearch.tsx    # Address autocomplete
│   │   └── RouteDisplay.tsx      # Route polyline
│   │
│   ├── ride/                     # Ride-related components
│   │   ├── RideCard.tsx          # Ride summary card
│   │   ├── DriverInfoCard.tsx    # Driver details
│   │   └── RideStatusTimeline.tsx
│   │
│   └── driver/                   # Driver-specific components
│       ├── OnlineToggle.tsx      # Go online/offline
│       ├── RideRequestCard.tsx   # Incoming ride request
│       └── EarningsCard.tsx      # Earnings display
│
├── hooks/
│   ├── useGeolocation.ts         # Browser geolocation
│   ├── useDebounce.ts            # Debounce utility
│   └── queries/                  # TanStack Query hooks
│       ├── useRides.ts
│       ├── useWallet.ts
│       └── useDriver.ts
│
├── pages/
│   ├── auth/
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── ForgotPassword.tsx
│   │
│   ├── common/
│   │   ├── Profile.tsx
│   │   ├── Settings.tsx
│   │   └── ChangePassword.tsx
│   │
│   ├── rider/
│   │   ├── Home.tsx              # Booking page
│   │   ├── RideTracking.tsx      # Active ride tracking
│   │   ├── RideHistory.tsx       # Past rides
│   │   └── Wallet.tsx            # Wallet management
│   │
│   └── driver/
│       ├── Dashboard.tsx         # Driver home
│       ├── Register.tsx          # Driver registration
│       ├── ActiveRide.tsx        # Manage active ride
│       └── Earnings.tsx          # Earnings page
│
├── store/                        # Zustand stores
│   ├── authStore.ts              # Authentication state
│   ├── locationStore.ts          # Location state
│   └── uiStore.ts                # UI state
│
├── services/
│   ├── location.service.ts       # Geocoding (Nominatim)
│   └── routing.service.ts        # Routing (OSRM)
│
├── types/                        # TypeScript definitions
│   ├── api.types.ts
│   ├── auth.types.ts
│   ├── user.types.ts
│   ├── driver.types.ts
│   ├── ride.types.ts
│   └── wallet.types.ts
│
├── utils/
│   ├── constants.ts              # App constants
│   ├── formatters.ts             # Date, currency formatters
│   ├── validators.ts             # Zod schemas
│   └── cn.ts                     # Class name utility
│
├── styles/
│   └── index.css                 # Tailwind + custom styles
│
├── App.tsx                       # Main app with routes
└── main.tsx                      # Entry point
```

---

## State Management

### Auth Store (Zustand + Persist)
```typescript
{
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
}
```

### Location Store (Zustand)
```typescript
{
  pickup: Location | null
  dropoff: Location | null
  currentLocation: Coordinates | null
}
```

---

## API Integration

All API calls go through the Axios client with:
- **JWT Token Injection** - Automatically adds `Authorization: Bearer <token>`
- **Token Refresh** - Refreshes expired tokens automatically
- **Error Handling** - Standardized error responses

**Base URL:** Configured via `VITE_API_BASE_URL` environment variable

---

## Maps Integration (FREE)

- **Map Tiles:** OpenStreetMap
- **Geocoding:** Nominatim (address search)
- **Routing:** OSRM (route calculation)

All map services are free and open-source - no API keys required!

---

## Backend Services

The frontend connects to these backend microservices:

| Service | Port | Description |
|---------|------|-------------|
| User Service | 8081 | Authentication, user management |
| Driver Service | 8082 | Driver registration, location |
| Ride Service | 8083 | Ride booking, status |
| Payment Service | 8084 | Wallet, transactions |
| Notification Service | 8085 | Push notifications |

---

## Development Notes

### Adding a New Page

1. Create the page component in `src/pages/`
2. Add the route in `src/App.tsx`
3. If it needs data fetching, create a query hook in `src/hooks/queries/`

### Adding a New API Endpoint

1. Add the endpoint in the appropriate `src/api/*.api.ts` file
2. Add TypeScript types in `src/types/`
3. Create a query/mutation hook if needed

### Protected Routes

Wrap routes with `<PrivateRoute>` component to require authentication:
```tsx
<Route
  path="/protected-page"
  element={
    <PrivateRoute>
      <ProtectedPage />
    </PrivateRoute>
  }
/>
```

---

## Remaining Work

- [ ] **Phase 6:** Real-time WebSocket integration
- [ ] **Phase 7:** Animations, dark mode, error boundaries
- [ ] **Phase 8:** Testing & deployment
