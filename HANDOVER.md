# GLO online store — handover

**Page:** https://www.glodigitalstudio.com (phones open `m/`). A push to `main` goes live at once.
**Staff photo page:** https://www.glodigitalstudio.com/files/#<token> (the link is written into each order's notes)
**Data:** Supabase project `glo-studio` (ajwmbvwpyaojattengty). The order functions live in the database; read them there. The first setup file, `setup-online.sql`, is only in the old history of `candidcineframe/candidcineframe-website` (folder `online/`).
**Design source:** Claude Design files Main/Builder/Art `.dc.html` from the GLO handover Drive folder.

## Logo (owner, 24 and 25 Dec 2026)
The logo is redrawn as a sharp drawing, same design, without the gold corner. Never stretch, recolour or redraw it. Files and the full table: `assets/` and HANDOVER.md, section "Logos", in the repo `candidcineframe/glo-studio`.
- Small places: GLO alone (`glo-mark.svg`). Some room, from about 55px tall: GLO with DIGITAL (`glo-digital.svg`). Only a few large places, from about 90px: with PHOTO, PRINT, FRAME (`glo-wordmark.png`).
- The letters GLO are always `#BE8927`, on every background and palette. DIGITAL and the small line are black or white. That yellow is used nowhere else.
- Dark backgrounds use the `-white` file, never a colour filter. No tiny letters that are hard to read.
- On this website since 25 Dec 2026, with the owner's yes: `img/glo-mark.svg` in the phone top bars, Track my order, Privacy and Refunds; `img/glo-digital.svg` in the computer top bar and the footer. The colours stay white, sand and deep green: the owner saw a sage green version and chose the new logo only.
- Since 25 Dec 2026, with the owner's yes: the store's own "bright glass" shopping bag icon (`favicon.ico`, `img/store-tab-48.png`, `img/store-icon-192.png`, and `img/store-icon-180.png` for the iPhone home screen), and `img/share.png`, the picture shown when a store link is shared (`glo-digital.svg` on white, 1200×630). The bag icons are copied from `candidcineframe/glo-studio`, branch `icons-for-other-apps`, commit 87d1fed, folder `app-icons/online-store`; that branch is never merged. `img/icon-512.png` (GLO on white) is the logo given to Google. The old badge is gone. After changing the shared picture, give it a new file name, because WhatsApp and Facebook keep the old one.

## How the page is built
- `tpl/Main.html`, `tpl/Builder.html`, `tpl/Art.html` are the approved design templates, nearly as designed, with `{{holes}}`, `sc-if`, `sc-for`, `dc-import`.
- `dc.js` is a small renderer for those templates (patches the page in place, so typing and sliders keep focus).
- `main.js`, `builder.js`, `art.js` hold the logic (the design's `renderVals()`, wired to real data).
- `app.js` starts it: loads prices/holidays/booked slots from `glo_public_info()`, the border list from `borders/list.json`, and the out-of-stock list from the app's `gallery/site/borders-out.json`.
- `borders/` holds the real border photos copied from the Glo Studio app (`assets/borders`, `<code>-s.jpg` strip and `<code>-c.jpg` corner). Keep the codes the same as the app. When the app gets new borders, copy the photos and update `list.json`.
- After changing a file, bump its `?v=` in `index.html` / `app.js` so phones load the new copy.

## What the public page can do in Supabase (nothing else)
- `glo_public_info()` — prices from `co/gd/cfg/items`, holidays, booked sitting times, contact, policies.
- `glo_public_order(p)` — works out prices again on the server, adds 5% off frames for 3–4 frames, 10% for 5+, and writes `co/gd/orders/<id>` with series `OG-`, next seq, `OG-000N`. Status `new`, assigned to the first name in settings `counterOrder` (so the counter gets the app's new-order pop-up and beep), `pays: []`, and the notes start with "ONLINE ORDER · PAYMENT PENDING". The full web detail is under `web`.
- `glo_public_book(p)` — sittings (Convocation 30 min, Family 1 hour, Studio 15 min), 30-minute slots in opening hours (Mon–Sat 9–7, Sundays and holidays 10–6), saved as an OG order with a `sitting` line and `web.kind = booking`, price 0 (agreed at the studio).
- `glo_order_files(tok)` — list of photos for the staff photo page.
- Photo uploads go to the public bucket `web-orders` under `t/<24 random chars>/`. Anyone can upload images there (50 MB each); nobody can list the bucket. The anon role has no access to `public.docs` at all.

## Open items
- Delivery charge: settled 28 Dec 2026 (owner): GLO books the Uber or PickMe, the customer pays for it. No price range is shown; `delivery.json` stays empty.
- Gift prices other than the double-side frame: the counter estimates on WhatsApp.
- About story text and real photos: still to decide (a short neutral line is in `main.js`, `story`).
- Size groups Small/Medium/Large: as in the design, not yet confirmed.
- Bank details for transfers: not on the page; the counter sends them on WhatsApp.
- "Chat with GLO" opens WhatsApp for now. The in-app customer inbox is still to be built in the Glo Studio app.
- The app shows OG orders like any other order but has no "waiting for payment" status; the notes say to wait for the transfer.

## Change log
- 2026-12-20 v1: first test launch. Design rebuilt from the Claude Design source; orders, bookings and photo uploads connected to Supabase; real border photos.

## 20 Dec 2026 · round 1 feedback (Vasanth)
- Header: GLO wordmark logo (img/), small About/Help links by search, no category menu. Person icon opens "My profile" sheet (sign-in planned; shows what is saved on this phone and order/booking numbers placed on this phone).
- Scrolling offer banner; quick-book bar (sitting, day, time dropdowns) above the builder.
- WhatsApp always opens in a new tab (anchor target=_blank; chat uses a temporary anchor click).
- Basket, photos and work in progress saved on the phone (IndexedDB 'glo-online', key 'builder'); name/phone and order numbers in localStorage (glo.me, glo.orders).
- Frame builder: border width explanation, finished outer size, warning + "Too wide" tag when moulding > ~1/5 of the photo's short side (Builder.maxBorder).
- Booking v2 (migration glo_online_booking_v2): Convocation / Family / Studio portrait / Passport & visa, each with duration + photos (or type + copies), visa country, 4 days ahead, 5/15-minute steps, busy-time flag (PLACEHOLDER: Sundays/holidays all day, other days from 4 pm), payment pending note. Prices still agreed on WhatsApp.
- Chat: quick answers first, then name + WhatsApp number required, auto-reply "within 10 minutes" (closed-hours text outside opening hours).
- Footer: About + badge, "ground floor" (was wrongly "first floor, no lift"), contact buttons, one-line shop links. Help answers shortened. "Shop by need" removed (cards cover it).
- Still to do: chat inbox in GLO Studio app with 10-minute escalation to Vasanth (needs push), customer sign-in (code channel to decide), real sample photos, busy surcharge amount, sitting prices, payment method.
- 20 Dec (later): colours back to the original Calm & Elegant palette (ink #1F2B27, green #1E3A34, accent #D8BD84, soft #EFE7D8, tint #F7F3EC) at Vasanth's request; Book a sitting made compact (one card: sitting, options, day/time dropdowns, name/phone, Book). Keep this palette unless Vasanth decides otherwise.

## Round 2 (20 Dec 2026) — showcase, authorised strip, photos
- "What we make" is now a rolling showcase (main.js `SHOW`): Authorised studio, Passport & visa (Rs 1,000), Visa sizes, Print sizes, Frames (Glass/Duro/Canvas), Canvas, Prints, Albums, Restoration, Gifts. It auto-advances every ~4 s, pauses for 7 s after a touch, and stops under reduced motion. Info cards open a bottom sheet (state `info`).
- Government authorised strip under the header, in GLO's own words (no government/DRP/Kodak/Canon logos). Links to the Immigration list (GLO is no. 54, Colombo). NIC is walk-in only: no NIC price, booking or order.
- About card + stats restored; Shop by need restored with real photos; sittings show photos. New sitting "Baby & newborn" (30 min / 1 hour, 5 / 10 photos are placeholders); migration glo_online_booking_baby allows it in glo_public_book.
- Photos in img/w/ are cropped from Vasanth's posters folder (originals have white print borders, trimmed). Convocation has no photo yet ("Photo soon").
- Canvas is info-only (WhatsApp ask) until sizes/prices are set; the frame builder still has Glass and Duro.

## Round 3 (20 Dec 2026): phone layout
- Phones (720px and narrower) open straight on the builder at `m/` (redirect in index.html head). Desktop unchanged.
- `m/index.html`: one-page phone builder (Frame, Print, Design, Gift; 3 tabs each), basket and checkout. Prices from glo_public_info, borders from borders/list.json + borders-out.json, orders through glo_public_order and the web-orders bucket, same as desktop. Basket and work in progress are kept on the phone (IndexedDB `glo-phone`).
- Prints and gifts upload the photo as shown in the preview (crop, zoom, colour baked in). Frames upload the original plus an edits note. Canvas goes in as a design quote ("Canvas print"). Stand/Hang goes in the frame note.
- Home on phones = `?home`: `phone-home.js` adds the fixed top bar and the Frame/Print/Design/Gift row, and hides the desktop header strips and the embedded builder. Main's go() sends phones to `m/`.
- Chat: no name/number up front; the message goes to WhatsApp. The in-site inbox is still Phase 2.

## 21 Dec 2026 · customer confirmation and tracking
- New page `track/`: the customer types their order number and the phone number they ordered with and sees the progress (received, payment confirmed, being made, ready, collected/delivered; bookings: booked, advance paid, sitting done, collected), the day, total, paid and balance. `track/?no=OG-0004` fills the number in; the phone is filled from this phone's `glo.me`.
- Server function `glo_public_track(p)` in `sql/glo_public_track.sql` (read only; needs order number + last 9 digits of the phone). It reads the app's `status` (new / supplier / ready / delivered / cancelled) and `pays`, so the page updates as soon as the counter changes the order in the Glo Studio app. Counter orders with a phone number can be tracked too.
- Thank-you screens (desktop and phone) now list what happens next, with "Send my order to WhatsApp" (opens a chat to GLO with the order number, name and total, so the customer has a copy and the counter can reply with the bank details) and "Track my order".
- Track links: header (About · Help · Track order), phone home tabs, My profile order list, FAQ, booking message.
- Still manual: the counter sends the bank details and the "ready" message on WhatsApp. Automatic WhatsApp/SMS messages need a provider account (not set up).

## 22 Dec 2026 · customer chooses when photos are deleted
- Checkout sends `wipe` (`now` or `week`) with `glo_public_order`. New pages `privacy/` and `refunds/`.
- `sql/glo_photo_cleanup.sql` + Edge Function `photo-cleanup`: hourly job deletes order photos that are due. Only touches the `web-orders` bucket.

## 23 Dec 2026 · store gaps (live since 23 Dec 2026, with Vasanth's yes)
**Delivery price.** `delivery.json` holds the usual lowest and highest charge in rupees, for example `{ "from": 400, "to": 900 }` (made-up numbers). Both the computer and the phone page read it. It shows under the basket total, beside the address box, on the order button ("+ delivery"), in the thank-you steps and in Help. While it is `null` (as decided on 28 Dec 2026) the pages say that GLO books the ride, the customer pays for it, and hears the charge before sending. To change the price, change only this file.

**Private photos.** The `web-orders` storage is private. `files/` asks the Edge Function `order-photos` (`sql/functions/order-photos`) with the order's token and gets addresses that work for 15 minutes. Whoever has the whole `files/#token` link can still open that page, so it stays in the order notes only. How it went live, in this order:
1. Deploy `order-photos` with `verify_jwt` off (the token is the check).
2. Merge this branch to `main` and open `files/` with a real order link.
3. Send the old test shop to the live shop (branch `old-shop-redirect` in `candidcineframe/candidcineframe-website`).
4. Apply `sql/glo_private_photos.sql`. It changes the link in new order notes, closes `glo_order_files` to the public and makes the storage private. The undo lines are at the bottom of the file.
5. Check: an old direct photo address must fail, and `files/` must still show the photo.

The hourly photo deletion is not affected. The management app opens photos only through `files/#` + `web.token` (agreed with its thread), so keep `web.token`, the OG- numbers and the status names.

**Moving the photo.** Phone: arrow buttons in the Photo tab, switched off when there is no more photo that way. Computer: moving, turning or straightening no longer leaves an empty gap beside the photo (`photoFit` in `builder.js`), and the buttons are 44 points.

**Smaller fixes.** WhatsApp buttons are a darker green (#0F7A3D, contrast 5.4). Business details for Google are in `index.html`. The phone and computer pages point to each other. Fonts no longer hold up the first view.

**Speed**, measured with Lighthouse on a local copy with a simulated slow phone, without the live database: phone shop 81 of 100, main content after 4.5 s (Google's target is 2.5 s); phone home page about 70, with a layout shift of 0.125 (target 0.1). Most of the wait is that the page is drawn only after its scripts and prices load. Not fixed yet.

**Tests.** Full orders on iPhone 13 size and on a computer, with stand-ins for the database (no real order). Not yet tried on a real iPhone.

## 28 Dec 2026 · phone page in the iPad's layout: tried and taken back
Live for about an hour (PR 5), then taken back on the owner's word (voice, 2:05 PM): the way in, menus and first screen stay as before. Only the screen inside the frame maker is to change: frame as big as the phone allows, one sliding row of borders, one sliding row of sizes, no scrolling. That is being made on its own branch.

## 28 Dec 2026 · frame maker with the big frame (live since 28 Dec 2026, 2:15 PM, owner: "This the one"; way back: branch `backup-2026-12-28-before-big-frame`)
- Only the Frame screen of `m/index.html` (`body.fm`, `drawFrame`): the frame as large as the screen allows, below it one sliding row of borders and one of sizes, nothing to scroll up or down. The menus stand above it as before and step aside at the first touch (`body.in`); the arrow in the bar brings them back. Turning, photo tools, kind, white card and stand/hang are under Options; stand or hang is asked at "Add to basket". Print, Design, Gift and the basket are unchanged.
- Test copy: `python3 -I tests/build-copy.py OUT`. Checks: `PW=<playwright> node tests/frame-maker.js OUT PHOTO.jpg`.
- Photo prints in the same way (live since 28 Dec 2026, 5:15 PM, owner: "look ok"; way back: branch `backup-2026-12-28-before-big-print`): copies, Glossy/Matte and white border in the first row, sizes in the second, photo tools under Edit. What is shown counts as chosen (before: Glossy or Matte had to be touched).

## 28 Dec 2026 · ordering by voice (LIVE since 28 Dec 2026, on the owner's yes; way back: branch `backup-2026-12-28-before-voice`)
Asked by the owner (voice, 28 Dec): the customer says what they want, Claude fills in the phone order page.
- Page: `m/talk.js` (button, window, microphone), `GLOM.fill/page/add/ask` in `m/index.html`. The customer adds the photo, types name and address, and sends the order themselves. No price is spoken.
- The phone itself hears and speaks (its browser's speech service, from Google or Apple), so there is no speech bill and the shop iPad's Microsoft hours are never touched. Where the browser cannot hear, the customer types or uses the keyboard's microphone.
- Server: `sql/functions/store-talk` with `sql/store_talk.sql`: 20 answers a day for one phone number, 300 in all, stop at $1 a day. Numbers are kept only as a scrambled code. Checks: `node tests/store-talk.mjs`.
- `sql/store_talk.sql` was run and `store-talk` deployed (Verify JWT off) on 28 Dec 2026. To switch it off: set the secret `STORE_TALK` to `off`; the button then hides by itself.
- Tried with the real Claude, typed words, no order sent: 5 answers cost 4.4 US cents, 3 to 5 seconds each. Not yet tried by voice on a real iPhone or Android phone.

## 29 Dec 2026 · the owner's shop answers
The owner's general answers (glo-studio, `ipad/talk-core.js`, `ANSWERS`) stand in Help (`FAQ` in `main.js`) and, for frames, in what Claude is told (`store-talk/core.mjs`). Counter-only rules and Tamil stay on the iPad. Never give rent or staff pay as a reason for a price. Change an answer in both places. Way back: branch `backup-2026-12-29-before-shop-answers`.

## 1 Jan 2027 · days per frame border (LIVE since 1 Jan 2027, about 1:10 PM; way back: branch `backup-2027-01-01-before-border-days`)
Asked by the owner (voice, 1 Jan): whoever picks a border sees how many days the frame takes. The numbers come from GLO Books (Border catalogue) in `borders-out.json`; the rule is `border-days.js`, the same file as in glo-studio: change both. Phone: line above the borders (`DAYL`), computer: above the price. "Conditions apply", and a border that is ready in 1 day is offered when the chosen one is not. Borders without a width stay hidden until it is typed in GLO Books.
- The order sends `days`. `setup-border-days.sql` (glo-studio) was run first on the live database; without it the server moves a one-day frame to two days. `store-talk` was deployed again (more borders, the days).
- Checks: `tests/border-days.js`, `tests/frame-maker.js`, `tests/store-talk.mjs`.

## 1 Jan 2027 · own borders and delivery days (LIVE since 1 Jan 2027, about 2:20 PM; way back: `backup-2027-01-01-before-own-borders`)
The borders are `borders/list.json` with the owner's changes from `borders-out.json` (`BDAYS.list`), pictures with `BDAYS.img`, own words for "conditions apply" in `cond`. Go live after glo-studio.

## 1 Jan 2027 · photos of ready-made frames and albums (way back: `backup-2027-01-01-before-shop-photos`)
The Gift page shows "Ready-made frames and albums" from `shop` in `borders-out.json` (name, price and picture come from GLO Books, Price list > Photo; glo-studio HANDOVER rule 43). The double-side frame goes on to "add your photo" as before. The others go into the basket (`SHOPBUY` true in `m/index.html` and `builder.js`, on the owner's yes of 7:17 PM); the live `glo_public_order` knows the type `shop` (glo-studio `setup-shop-order.sql`). With `SHOPBUY` false in both files the button opens WhatsApp. The first pictures are in `img/shop`. Check: `tests/shop.js` (`WA=1` = the WhatsApp way).

## 2 Jan 2027 · straight border pictures (way back: `backup-2027-01-02-before-frame-look`)
`borders/SP*-s.jpg` were made again (straight, even light, cut from the real corner photo where there is one). The same files as `assets/borders` in glo-studio, HANDOVER rule 44.

## 2 Jan 2027, later · borders with their original photos (way back: `backup-2027-01-02-before-original-photos`)
The owner typed "pls use the original pic", "border". `borders/SP*-s.jpg` are cut from the real corner photo, without changed colours (white ones lose the blue cast). Same files as in glo-studio, HANDOVER rule 44.
