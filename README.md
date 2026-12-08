# Dzoka demo (working title)
Clickable static demo of a Zimbabwe visitor app, tourism-first: three shared-timer hero slideshows (attractions, cuisine, live experiences), destination pages (about, best time, how to get there, nearby stays, things to do, "Eat nearby"), ZTA-registered stays, mock Pesepay checkout, and a host flow. Mock data only. All ZTA numbers are DEMO ONLY. No backend, no real payment calls.

- Look: clean, minimal dark travel UI (round 4 restyle). Manrope variable font (OFL), subset and self-hosted in fonts/; terracotta, sandstone and cream from the Dzoka logo; logo assets in brand/.
- Photos: real Zimbabwe photos from Wikimedia Commons (CC BY, CC BY-SA, CC0, public domain), resized to <= 800px WebP, stored in img/, lazy-loaded, never hotlinked. Credits: in-app "Photo credits" page (#/credits) and credits.js. Hero slideshows: first frame of each is eager, the rest load just before they show; they pause on hidden tab, hover or focus, and stay static with reduced motion or Lite mode.
- VAT figures: ZIMRA, threshold US$25,000 (from 1 Jan 2024), standard rate 15.5% (from 1 Jan 2026): https://www.zimra.co.zw/domestic-taxes/vat/vat-registration , https://www.zimra.co.zw/domestic-taxes/vat/mechanics-of-vat
- Growth & Partnerships research: PARTNERSHIPS.md (also in-app at #/host/growth). Research only; every action needs Elton's approval.
