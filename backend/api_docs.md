# GO - Green Operation Backend API Documentation

## Base URL
`http://localhost:5000/api`

## Authentication
`POST /api/auth/register`
- **Body**: `{ "name", "email", "password", "role", "vehicleNumber" }`
`POST /api/auth/login`
- **Body**: `{ "email", "password" }` -> Returns `{ token }`
`GET /api/auth/profile` 
- Get current user profile (Requires Auth)

## Ambulance
*Requires Auth (Role: 'ambulance')*
`POST /api/ambulance/emergency`
- **Body**: `{ "type", "patientName", "patientCondition", "originLat", "originLng", "targetHospitalId", "eta" }`
`PUT /api/ambulance/location`
- **Body**: `{ "latitude", "longitude" }`
`PUT /api/ambulance/emergency/:id/end`

## Traffic Authority
*Requires Auth (Role: 'traffic' or 'admin')*
`GET /api/traffic/notifications`
`PUT /api/traffic/notifications/:id`
- **Body**: `{ "status" }` ('cleared' or 'manual_intervention_required')

## Hospital
*Requires Auth (Role: 'hospital' or 'admin')*
`GET /api/hospital/alerts`
`PUT /api/hospital/alerts/:id`
- **Body**: `{ "status" }` ('ready', 'preparing')

## Dashboard (Centralized Monitoring)
*Requires Auth (Role: 'traffic' or 'admin')*
`GET /api/dashboard/summary`
- Returns system metrics and active emergencies.

## Routing & Simulation
*Requires Auth (Role: 'traffic' or 'admin')*
`POST /api/routing/simulate`
- **Body**: `{ "emergencyId" }` -> Triggers simulated traffic notifications along an ambulance path.

## Real-time Socket.IO Events
- **Connect** to `ws://localhost:5000`
- **Emit `joinRoom`**: Pass room name (e.g., `'hospitals'`, `'traffic_authorities'`)
- **Listen `newEmergencyAlert`** (Hospital)
- **Listen `ambulanceLocationUpdate`**
- **Listen `newTrafficNotification`** (Traffic)
- **Listen `hospitalStatusUpdate`**
