# Cat Sitter Booking: project notes

## What the app is for
Cat owners book a sitter to visit their cat while they are away. Each booking is saved with the status "Waiting" until the sitter's side handles it. Payment is not in this version.

## Main screens
- Home (`/`): what the app does, with buttons to book or see bookings.
- Book a visit (`#/book`): name, cat's name, visit date and time, notes. Pressing Book saves the booking.
- My bookings (`#/bookings`): the bookings for one owner name, with their status. The name is remembered on this device.
- Operator view (`#/operator`): every booking, newest first, refreshed every 3 seconds. Shows each job's status (waiting, in progress, done, rejected).

## API endpoints (backend)
- `POST /api/bookings`: save a booking. Body: `ownerName`, `catName`, `visitAt`, `notes`.
- `GET /api/bookings`: all bookings (operator view).
- `GET /api/bookings?owner=NAME`: bookings for one owner (my bookings).
- Table: `public.booking_jobs` (the queue and the booking in one row), created on first use. Status: waiting, in_progress, done, rejected.
- Table `public.stand_in_calendar_slots`: one row per visit time the stand-in sitter calendar has taken.
- The old `public.bookings` table is no longer used.

## Reviews (owners rate the sitter)
- Reviews page (`#/reviews`), linked from the menu: a rating from 1 to 5 (dropdown), a comment and the owner's name. The page shows the average and every review, newest first.
- There is one stand-in sitter, so reviews are about the sitter in general (no sitter name field).
- Table `public.sitter_reviews`, created on first use. Rating must be 1 to 5; comment up to 1000 characters.
- API: `GET /api/reviews` (all, newest first, up to 100), `POST /api/reviews` (body: `ownerName`, `rating`, `comment`), `DELETE /api/reviews/{id}`.
- Reviews page: each review has Delete with a confirm step ("Yes, delete" / "Cancel"). Sort by newest or highest rating, and show all ratings or one star count (sorting and filtering happen in the page on the loaded reviews).
- Home page shows the average rating and the number of reviews, with a link to Reviews.
- No sign-in yet, so anyone can delete any review (decided by the user to add delete; sign-in would limit it later).

## Sitters
- Sitters page (`#/sitters`): a list of sitters with name, city, price per visit and a short bio, with a search by city (partial, any case). Each card links to its details page.
- Sitter details page (`#/sitters/{id}`): the sitter, the average rating, its own reviews, and a form to leave a review for this sitter.
- Table `public.sitters` (created on first use, with 5 example sitters when empty): name, city, price_per_visit (whole number, no currency sign yet), bio.
- Reviews left on a sitter's page are saved with that sitter (`sitter_id` in `public.sitter_reviews`). Reviews from the Reviews page have no sitter and still show on the Reviews page and in the Home average.
- API: `GET /api/sitters?city=` (list), `GET /api/sitters/{id}`, `GET /api/sitters/{id}/reviews`, `POST /api/sitters/{id}/reviews` (body: `ownerName`, `rating`, `comment`).
- Assumption: the 5 example sitters are made-up names for practice; the user has not chosen a currency for prices.

## Queue (step 1: a queue separates asking from doing)
- Book saves a job as "waiting" and answers at once.
- A background worker takes the oldest waiting job, marks it "in_progress", asks the stand-in sitter calendar (4 seconds per call, one booking per visit time), then marks it "done" or "rejected" with a note.
- My bookings and the Operator view refresh every 3 seconds while a job is still waiting or in progress.
- Known gaps, for later steps: a job stuck "in_progress" after a crash or error stays that way.

## Retries (step 2: trying again when a call fails)
- The stand-in calendar fails about 1 call in 3. `POST /api/bookings/outage` makes it fail every call for 1 minute (Operator view button "Take the calendar down for 1 minute").
- The worker tries up to 4 times (MAX_TRIES in the frontend, MaxTries in the worker), waiting 2, 4, then 8 seconds between tries. Each try is counted in the `attempts` column and shown as "Tries" in the Operator view.
- While waiting for the next try the status is "retrying": My bookings shows "Trying again (n of 4)".
- After the last failed try the status is "failed": "Could not confirm".
- A clash for the same visit time still ends as "rejected" at once, with no retry.
- Decision still open (the user decides): how long to keep retrying during an outage before giving up. Currently 4 tries.

## Jobs that gave up (step 4: jobs that can never succeed)
- A booking whose 4 calendar tries all fail, and a payment that is still not charged after 4 tries, go to the table `public.dead_letter_jobs` and to the "Jobs that gave up" list on the Operator view.
- Each row shows the kind, booking number, owner, tries, the last answer, the money already captured (from the payment ledger) and the decision.
- Operator buttons: "Try again" (the job goes back in its queue with tries reset; status "retried") and "Close" (status "closed").
- API: `GET /api/deadletters`, `POST /api/deadletters/{id}/retry`, `POST /api/deadletters/{id}/close`.
- Decided by the user: a sitter calendar that never answers goes to a person (after its 4 tries). A payment the provider declines goes to a person at once, with no automatic retry. Nothing is settled by the system alone.
- Operator view test: "Test: decline the next charge" makes the next charge refused, so its job lands in the list.
- No email or Slack alert: the user decided to skip it.

## Decisions the user made
- App name: Cat Sitter Booking. Design: owners book and pay, a queue passes each booking to the sitter's calendar and a payment provider.
- Skill path: Message queues and retries. Steps 1 to 4 (queue, retries, duplicate handling, jobs that gave up) are built; each step is designed with the Mentor first.
- Payment is not built yet: it needs a payment provider key, which the user adds under Integrations when they want it.
- No sign-in yet: My bookings is found by the owner's name.
