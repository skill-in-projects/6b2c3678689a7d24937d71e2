# Cat Sitter Booking: project notes

## What the app is for
Cat owners book a sitter to visit their cat while they are away. Each booking is saved with the status "Waiting" until the sitter's side handles it. Payment is not in this version.

## Main screens
- Home (`/`): what the app does, with buttons to book or see bookings.
- Book a visit (`#/book`): name, cat's name, visit date and time, notes. Pressing Book saves the booking.
- My bookings (`#/bookings`): the bookings for one owner name, with their status. The name is remembered on this device.
- Operator view (`#/operator`): every booking, newest first, refreshed every 10 seconds.

## API endpoints (backend)
- `POST /api/bookings`: save a booking. Body: `ownerName`, `catName`, `visitAt`, `notes`.
- `GET /api/bookings`: all bookings (operator view).
- `GET /api/bookings?owner=NAME`: bookings for one owner (my bookings).
- Table: `public.bookings`, created on first use.

## Decisions the user made
- App name: Cat Sitter Booking. Design: owners book and pay, a queue passes each booking to the sitter's calendar and a payment provider.
- Skill path: Message queues and retries. The queue, retries, duplicate handling and dead-letter steps are not built yet; each one is designed with the Mentor first.
- Payment is not built yet: it needs a payment provider key, which the user adds under Integrations when they want it.
- No sign-in yet: My bookings is found by the owner's name.
