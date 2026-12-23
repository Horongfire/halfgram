# Halfgram

A shop for a fictional label whose clothes weigh almost nothing. A concept by [Perigee](https://perigeeweb.com).

- `space.js`: one three.js scene. Each garment is a sheet pushed out by the depth of its own photograph (`assets/*-n.webp`: normals in red and green, depth in blue), lit by the bead that runs round the ring. The stone beside each piece is drawn to the size of that many grams of granite.
- `bag.js`: the bag, which also adds up the weight.
- `tokens.css`, `base.css`, `style.css`: plain CSS, no build step. Open `index.html` through any static server.

Without WebGL or scripts the page falls back to the photograph, the four pieces and the shop. With reduced motion everything holds still.

The garments, people and pictures were made with Gemini. Nothing here is for sale.
