# Vwork website

Static site. No build step: upload the folder to GitHub Pages or any host.

Leave out `media/3D Showreel.mp4` and `media/HITAM X UNITY MALL.mp4`. They are the full-size originals (165 MB together). The site uses the web copies, `showreel.mp4` and `unity-mall.mp4`.

## Preview

`node serve.mjs`, then open http://localhost:4180.

## Before launch

- `js/config.js`: add the WhatsApp number, email and Instagram link. While WhatsApp and email are blank, the enquiry form only copies the visitor's message.
- `js/config.js`: add finished reels and YouTube edits to `videos`. The shelf under the demo edit appears automatically.
- `index.html`: `og:image` points at the GitHub Pages address. Update it if you move to your own domain.

## Files

- `js/hero.js`: the pieces that spell VWORK and rebuild into other shapes. Shapes are listed in `FORMS`.
- `js/model.js`: the radio with the mesh slider.
- `js/main.js`: project previews, demo edit, enquiry form.
- `media/`: the two finished films, clips recorded from the four live projects, and `edit.mp4`, cut from the same footage. The shot list in `js/main.js` must match that file's timing.
- `js/vendor/three.js`: Three.js bundled with only the parts used here (MIT licence alongside). Font: Gabarito (OFL, in `fonts/`).
