# V Works website

Static site. No build step: upload the folder to GitHub Pages or any host.

Leave out `media/3D Showreel.mp4` and `media/HITAM X UNITY MALL.mp4`. They are the full-size originals (165 MB together). The site uses the web copies, `showreel.mp4` and `unity-mall.mp4`.

Leave out `media/WE - WORKS PORTFILIO.pdf` too. It shows a personal name, phone number and address. The site uses crops from it, in `media/design/`.

## Preview

`node serve.mjs`, then open http://localhost:4180.

## Publishing changes

Browsers keep files for 10 minutes on GitHub Pages, so a visitor can end up with a mix of old and new code. After changing any CSS or JS, raise the `?v=` number everywhere, using the same number in every file:

`sed -i 's/?v=3/?v=4/g' index.html js/main.js js/hero.js js/model.js`

## Before launch

- `js/config.js`: the enquiry form emails the address here. Add a WhatsApp number to send enquiries there instead, and an Instagram link to show it in the footer. The visible phone number and email are in `index.html`.
- `js/config.js`: add finished videos to `videos`. A shelf under the film appears automatically.
- `index.html`: `og:image` points at the GitHub Pages address. Update it if you move to your own domain.

## Files

- `js/hero.js`: the pieces that spell V WORKS and rebuild into other shapes. Shapes are listed in `FORMS`.
- `js/model.js`: the toy robot with the mesh slider and paint colours, modelled in code.
- `js/main.js`: project previews, films, enquiry form.
- `media/`: the two finished films and clips recorded from the four live projects. `media/design/` holds the branding and print work.
- `js/vendor/three.js`: Three.js bundled with only the parts used here (MIT licence alongside). Font: Gabarito (OFL, in `fonts/`).
- `js/vendor/lenis.js`: smooth scrolling (Lenis 1.3.32, MIT licence alongside).
