# SKKY — creative direction

> "SKKY isn't just a fragrance. it's a fashion piece." — taken from skkyco.com/pages/discover-skky

## The idea: the bottle is a mannequin, the cap is the outfit

The SKKY bottles look alike: a faceted glass block with a vertical **SKKY** label. What sets each one apart is the
**cap**: pink, cream or aqua, and a sculpted Santa hat for noël. So the site treats the cap as the fashion piece:

1. **The fitting room (hero).** A 3D SKKY bottle built in code. Visitors swap its caps like accessories. Each cap changes the
   liquid, the light, the giant word refracted behind the glass, the headline and the call to action. It is a product
   picker, not a decoration: the CTA always points to the fragrance being "worn".
2. **Four worlds, four interaction languages.** Each fragrance gets a chapter with its own palette, typography and a
   single interaction that matches its character:
   - **by the sea**: *touch*. The cursor sends ripples through a caustic water surface.
   - **midnight crème**: *swirl*. The cursor swirls soft cream and rose, which slowly melts back.
   - **by the stars**: *connect*. Its real notes (citrus neroli, peony, juicy fruits, sandalwood, amber, musk,
     creamy vanilla) hang as stars; the cursor draws the constellation.
   - **noël**: *shake*. A snow globe: dragging, tapping or fast scrolling whips up the snow around the Santa hat.
3. **Girl math, solved.** SKKY's own "girl math" copy (10ml ≈ 3–5 occasions, 30ml ≈ 14–15) becomes a calculator:
   price per occasion. Only sizes SKKY gives numbers for are calculated.
4. **"tohfa".** The word that keeps coming back in SKKY's real reviews. The reviews section is built around it,
   and the count is computed from the reviews themselves.
5. **Seasons.** The whole storefront (buttons, accents, announcement, ornaments, ambient particles) re-dresses itself
   for Ramadan, the two Eids, Christmas, Sham El-Nessim, Halloween and more. Dates are calculated automatically from
   the Hijri and Coptic calendars. The team controls it from the dashboard: auto, force a theme, preview, or edit colors and texts.

## Rules
- Real data only: names, prices, sizes, notes, descriptions, reviews and policies come from skkyco.com.
- The 3D bottle is a stylized model built in code from the product photos, not a scan. Real product photos are always shown next to it.
- Motion has a job: it shows a choice (cap swap), a character (world interactions) or a reading order (manifesto).
  Reduced motion means static compositions; weak devices and no WebGL get the photo fallback.
- Type: Bodoni Moda (editorial, fashion) + Inter Tight (UI). Reem Kufi only for Arabic seasonal greetings.

## Real assets that would improve this
- GLB models of the actual bottle and each cap from the cap designer (would replace the procedural model 1:1).
- Transparent PNG cutouts of each bottle (current photos are on white, so they are blended onto the tinted backgrounds).
- Lifestyle and editorial photography per fragrance world.
