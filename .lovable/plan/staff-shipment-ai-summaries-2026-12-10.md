# Staff Shipment AI Summaries

## Outcome
- Replace the blank operations home with a focused staff shipment list and shipment record view so the summary has a clear place to live.
- Add an on-demand AI summary of milestone history and unresolved/resolved exceptions to each staff shipment record.
- Keep AI calls server-side, require staff authentication, and use only that user's authorized shipment data.
- Show clear loading, empty, and failure states; retain the result in the current record view without adding database persistence.

## Assumptions
- Summaries are generated when a staff member requests them, avoiding AI usage on every page visit.
- The shipment data model, milestones, exceptions, and existing tracking page remain unchanged.

## Technical details
- Use the Lovable AI Gateway SDK and the workspace-resolved text model on the Responses surface.
- Use an authenticated TanStack server function with a server-side staff-role check and the existing user-scoped database client.
- Add focused tests for staff/customer authorization and verify the staff summary flow in the running app where authenticated access is available.