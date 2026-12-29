# Project architecture

- Public pages share PublicLayout with one navigation and footer; keep separate content pages under the existing BrowserRouter for a compact site.
- Cabin availability exposes only confirmed stay dates through a narrowly scoped database function; never grant public reads of guest bookings.
