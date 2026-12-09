# Café President – online bestellen (PWA)

Bestelpagina voor Café President, Galgestraat, Oudenaarde. Dizajni: krem + espresso, tituj serif (Playfair Display), sipas mockup-it "Harth Coffee". Hoort bij https://www.cafepresident.be/ (zet daar een knop "Bestel online" die naar deze pagina linkt).

Skedarët: `index.html` (e gjithë faqja), `fx.js` (efektet si te WebFurra: Lenis, GSAP, SplitText, BlurText, ShinyText, Magnet, Spotlight, ClickSpark, Particles), `vendor/` (GSAP, ScrollTrigger, Lenis), `manifest.json`, `sw.js` (offline), ikonat PNG.
`index-kafshata-oud.html` është versioni i vjetër (Kafshata Kitchen), i ruajtur si kopje.

## Gjuhët
Holandisht (parazgjedhur), frëngjisht dhe anglisht, me butonat NL / FR / EN lart djathtas. Zgjedhja ruhet në shfletues.
Të gjitha tekstet janë te objekti `T` në `index.html`; pjatat te lista `M`.

## Faqet (hash routes)
#home · #menu · #info · #cart · #checkout · #track (klienti ndjek porosinë) · #admin (paneli i stafit)

## Çka duhet zëvendësuar para publikimit
- **Menyja dhe çmimet** (`M` në `index.html`) janë shembuj. Vendos kartën e vërtetë të Café President.
- **Cilësimet** (`CFG`): tarifa e dërgesës 3 €, falas mbi 35 €, minimumi 20 €, kuzhina 11:30–21:00. Konfirmoji me kafenenë.
- **Ikonat** (icon-*.png, apple-touch-icon.png) janë ende të Kafshatës. Duhen bërë nga logoja e President.
- **Fotot** ngarkohen direkt nga cafepresident.be/assets. Pjatat pa foto tregojnë emrin në kornizë ari derisa të ketë foto.

Në prototip porositë ruhen në localStorage të shfletuesit. Në produksion zëvendësohen me API + databazë (p.sh. Supabase) dhe pagesa online me Mollie ose Stripe (Bancontact).
