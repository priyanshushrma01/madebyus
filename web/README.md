# Website, lead dashboard and Meta tracking

## Run locally
```bash
npm install
cp .env.example .env.local   # set SESSION_SECRET and ADMIN_PASSWORD
npm run dev                  # http://localhost:3000, admin at /admin
```
Without `DATABASE_URL`, an embedded Postgres (PGlite) stores data in `.data/pglite`. Set `DATABASE_URL` to a Neon connection string in production; tables are created on first request.

## Where to change things
- Brand, contact numbers, designer, CTA order and labels, service area, budget bands, pricing toggle, and Meta event names: `src/config/site.ts`
- Images, before/after pairs and style concepts: `src/config/images.ts`, with files in `public/images`
- Lead statuses: `src/config/leads.ts`

## Tracking
- **Browser:** PageView, WhatsAppClick and CallClick fire after consent. They go to the Pixel and to CAPI through `/api/events`, sharing an `event_id`. Clicks are custom events, never Lead.
- **Form:** Lead is sent server-side with `event_id = <leadId>.lead`. The browser Pixel fires the same id, so Meta counts it once.
- **CRM:** when a lead's status changes, QualifiedLead, Schedule and Purchase (with the booking value) are sent with `action_source=system_generated`, once per lead per event. Only leads with ad consent are sent.
- **Log:** every attempt is recorded in `event_log` and shown at `/admin/events`. Hashed identifiers are never stored in the log.
- **Testing:** set `META_TEST_EVENT_CODE` while testing in Events Manager.

## Deploy checklist
0. Set real `NEXT_PUBLIC_PHONE` and `NEXT_PUBLIC_WHATSAPP`. A production build refuses to run with the placeholder numbers (see `next.config.ts`). For a local test build only: `ALLOW_PLACEHOLDER_CONTACT=1 npm run build`.
1. Set `DATABASE_URL` (Neon), `SESSION_SECRET` (`openssl rand -hex 32`) and `ADMIN_PASSWORD_HASH` (`npm run hash-password -- "…"`).
2. Set the real phone number, WhatsApp number, brand name and designer name.
3. Set `NEXT_PUBLIC_META_PIXEL_ID` and `META_CAPI_TOKEN`. Test with `META_TEST_EVENT_CODE`, then remove it.
4. Optionally set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` for instant new-lead alerts.
5. Review the privacy notice at `/privacy`.
