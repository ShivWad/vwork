# V Works website

Static site. No build step: upload the folder to GitHub Pages or any host.

Leave out `media/3D Showreel.mp4` and `media/HITAM X UNITY MALL.mp4`. They are the full-size originals (165 MB together). The site uses the web copies, `showreel.mp4` and `unity-mall.mp4`.

Leave out `media/WE - WORKS PORTFILIO.pdf` too. It shows a personal name, phone number and address. The site uses crops from it, in `media/design/`.

## Preview

`node serve.mjs`, then open http://localhost:4180.

## Before launch

- `js/config.js`: add the WhatsApp number, email and Instagram link. While WhatsApp and email are blank, the enquiry form only copies the visitor's message.
- `js/config.js`: add finished videos to `videos`. A shelf under the film appears automatically.
- `index.html`: `og:image` points at the GitHub Pages address. Update it if you move to your own domain.

## Files

- `js/hero.js`: the pieces that spell V WORKS and rebuild into other shapes. Shapes are listed in `FORMS`.
- `js/model.js`: the helmet with the mesh slider and repaint shader. Its files are in `media/helmet/`, converted from `Helmet.fbx` and its 4096px textures in the Portfolio project.
- `js/main.js`: project previews, films, enquiry form.
- `media/`: the two finished films and clips recorded from the four live projects. `media/design/` holds the branding, print and app work.
- `js/vendor/three.js`: Three.js bundled with only the parts used here (MIT licence alongside). Font: Gabarito (OFL, in `fonts/`).
