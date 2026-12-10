# Safeair Shipment Compass

Build a production-minded, full-stack logistics management platform named "SAFE AIR CARGO - LOGISTICS MANAGEMENT SYSTEM" for Safe Air Cargo Logistics. This is a new project. The required scope is BOTH (1) a polished public company website and (2) a complete internal ERP/operations application plus (3) a customer self-service portal. It must support multiple departments and strict role-based access.

REFERENCE SITES
- Functional/reference product: https://recycler-pro-suite.lovable.app/
- Company/brand/content reference: https://safeaircargo.in/
Inspect both references if accessible. Use the first only as inspiration for useful functional depth and UX patterns; do not copy proprietary code or assets. Use the official company site for factual branding and company information. Do not invent company legal identifiers, addresses, phone numbers, rates, certifications, service guarantees, or operational claims. If a fact cannot be verified from the site, use clearly labelled editable placeholders.

PRODUCT GOAL
Create an integrated logistics ERP and operations platform, not a static dashboard or a collection of nonfunctional mock screens. Implement real CRUD flows, relational data, validation, search/filter/sort/pagination, role-aware navigation, useful empty/loading/error states, and data-driven dashboard metrics. Seed clearly labelled demo records only where useful; never represent demo values as actual company data.

PUBLIC WEBSITE
Responsive pages: Home, About, Services, Contact, Get a Quote, Track Shipment, Customer Login. Build a credible logistics visual identity aligned to the official website, with accessible typography, responsive navigation, strong CTAs, footer, and editable content. Quote form and tracking lookup should connect to application data and show validation/status feedback. Do not expose private shipment/customer data.

CUSTOMER PORTAL
Authenticated customers can see only their own organization’s bookings and shipments; track shipment milestones; access authorized shipment documents; view invoices and payment status; request quotations/bookings; raise and follow support tickets; manage their profile and authorized contacts. Enforce tenant/customer isolation on the server/database, not merely by hiding UI.

INTERNAL ERP MODULES
1. Executive dashboard with metrics derived from database records (bookings, active shipments, pending quotes, overdue invoices, operational exceptions), date filters and role-specific views.
2. CRM: customers/organizations, contacts, leads, follow-ups and activity history.
3. Rate management and quotation lifecycle: configurable service/rate cards, quote versions, approval, expiry, conversion to booking.
4. Booking and shipment lifecycle with shipment references, origin/destination, cargo details, pieces, weight/volume, service type, parties, status and milestone history.
5. Cargo operations: cargo acceptance, screening/packing checklist, handling notes, exceptions.
6. Tracking: milestone updates, internal notes, customer-visible events, ETA fields and exception alerts.
7. Documentation: AWB/HAWB/MAWB references and secure upload/download of relevant shipment documents.
8. Manifest preparation and airline/agent handover records.
9. Warehouse/inventory: locations, receipts, storage movements, dispatch and stock visibility where applicable.
10. Fleet, pickup and delivery assignment, driver/vehicle records and proof of delivery.
11. Vendors, airlines, agents and service-provider directory.
12. Finance/accounts: invoices, bills, receipts, payments, GST/tax configuration, receivables ageing and shipment profitability. Use configurable tax settings; do not hardcode legal/tax advice.
13. Claims and customer support ticketing with assignment, priority, SLA fields and status history.
14. Notifications: in-app notifications; email/SMS/WhatsApp integrations only when a provider is configured. Show clear setup status; do not fake message delivery.
15. Reports and analytics with date filters and export where feasible.
16. User, department, role and permission administration.
17. Master data/settings and audit/security logs.

ROLES
Super Admin, Administrator, Operations Manager, Booking Executive, Cargo/Warehouse, Dispatch Manager, Finance & Accounts, Sales & CRM, Customer Support, Customer Portal Customer. Use least-privilege permissions, protected routes, server-side authorization, and customer-level data isolation. Allow admins to configure users, roles, departments and permissions.

CORE WORKFLOW
Lead → quote → booking → cargo acceptance → screening/packing → manifest/airline handover → in transit → arrival/customs → delivery dispatch → proof of delivery → invoice/payment → closure. Support status transitions, timestamps, responsible users, audit trail, exceptions and customer-visible tracking events. Make workflow state consistent across modules.

TECHNICAL EXPECTATIONS
Use Lovable's supported default full-stack TypeScript stack and Supabase where available (PostgreSQL, Auth, Storage, RLS). Create normalized relational schema/migrations, foreign keys, indexes, constraints, secure storage policies, row-level security, role/permission checks, typed domain models, modular feature folders, service/repository/API layer, reusable components, validation, protected routes, and robust error handling. Never place service-role keys or secrets in client code. If Supabase is not connected/configured, build the integration-ready app and clearly identify the exact setup steps; do not pretend persistence/auth integrations are live when they are not.

DESIGN / QUALITY
Professional air-cargo/logistics enterprise UI; consistent design system, restrained palette, clear status indicators, compact operational tables, accessible forms, responsive layouts, desktop-first internal workspace and mobile-friendly public/customer portal. Build a polished cohesive product, not generic placeholder cards. Ensure all primary navigation and buttons work. Add realistic but explicitly DEMO-labelled seed data for preview. Include README with architecture overview, ER/data model, role matrix, environment setup, Supabase configuration, storage/RLS notes, integrations checklist, and local development instructions.

DELIVERY ORDER
First establish app shell, auth/roles and database foundation; then public website and customer portal; then CRM/quotes/bookings/shipments/tracking/documents; then cargo/manifest/warehouse/dispatch; then finance/support/reports/settings. Implement the most important end-to-end workflow rather than leaving disconnected screens. Keep the application name exactly "SAFE AIR CARGO - LOGISTICS MANAGEMENT SYSTEM".

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/883f02d7-1ea7-4796-a70a-2d24387da273).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
