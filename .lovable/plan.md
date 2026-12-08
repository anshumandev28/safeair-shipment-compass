# Shipment Operations Screens

## Outcome
- Replace the starter home with a staff shipment workbench: searchable shipment list, status filters, and a new-booking flow.
- Add a shipment detail screen with the operational timeline, status changes, and a customer-visible update composer.
- Add a public tracking page that accepts a shipment reference or AWB and shows only customer-visible updates.
- Show a sign-in gate before staff data is loaded; keep booking and updates under the existing database permissions.

## Assumptions
- The home page is the internal operations workspace for this milestone.
- Bookings and milestone creation are staff workflows; customers use public tracking rather than creating shipments.
- No broader public company website, finance, warehouse, dispatch, or full customer portal is included in this pass.

## Technical details
- Use the existing shipments, organizations, service types, and shipment_events data; rely on the current booking/status triggers and `track_shipment` function.
- Use the authenticated browser client and existing row-level access rules; do not expose internal shipment queries publicly or add a new schema unless required.
- Give every new content route its own title, description, and social metadata. Add focused route/workflow tests and verify the booking-to-tracking flow where an authorized test account is available.
