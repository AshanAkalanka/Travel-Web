# TravelGo mobile app

Flutter companion to the React website. Destinations, tours, hotels, authentication, favorites, and reservations use the existing Express backend and MongoDB database. Sign in with the same account on both clients. Refresh a list to retrieve changes made elsewhere.

## Run

Start the existing backend, then from this folder:

```powershell
flutter pub get
flutter run --dart-define=API_BASE_URL=http://YOUR_COMPUTER_LAN_IP:5000/api
```

For the Android emulator, the default is `http://10.0.2.2:5000/api`. Desktop and Flutter web default to `http://localhost:5000/api`. On a physical phone, use your backend computer's reachable LAN address and the same Wi-Fi network. Android debug builds permit HTTP; use an HTTPS backend for production builds and iOS.

The React client accepts `VITE_API_BASE_URL` (default `http://localhost:5000/api`). Both values must point at the same backend/database. Flutter web also needs its origin allowed by the backend's `CLIENT_URL` CORS setting.

## Shared endpoints

- `/locations`, `/tours`, `/hotels` and their detail routes: live listings, prices, ratings and availability.
- `/auth/login`, `/auth/register`, `/users/profile`: same accounts.
- `/users/favorites`: saved website destinations and tours.
- `/bookings`, `/hotel-bookings`: simulated card checkout.
- `/bookings/my`, `/hotel-bookings/my`: the signed-in user's reservations from either client.

The website homepage also reads the catalog API rather than displaying invented listing prices. Editorial hero imagery and copy remain local presentation content. Prices in the app are the backend's base USD values; website currency conversion is a display preference.

## Checks

```powershell
flutter analyze
flutter build web
```

