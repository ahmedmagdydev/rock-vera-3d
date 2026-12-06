# Rock Vera: 3D walk-through of my apartment

A walkable 3D model of the "Rock Vera" interior design concept, fitted to the real size of the apartment from the architect's floor plan.

Open `index.html` through a web server (GitHub Pages does this). It runs in any modern browser, on a computer or a phone.

- **Walk:** W/S walk, A/D turn, Q/E step sideways. On a phone, use the round pad.
- **Bird's-eye:** see the whole apartment from above and drag furniture around.
- **Edit:** tap any piece to change its colour, material, style or size. Tap a floor or a wall to change the room finishes.
- **Send:** make a PDF of the changes for the designer.

Changes are saved in the browser on each device.

## Files

| File | What it holds |
|---|---|
| `plan.js` | Rooms, doors and windows, and every piece of furniture. Positions are written in the designer's layout and fitted onto the real walls by the mapping at the end of the file. |
| `furn.js` | How each kind of furniture is built |
| `tex.js` | Floors, materials and textures |
| `world.js` | Walls, floors and ceilings built from the room plan |
| `app.js` | Walking, editing, saving and the PDF report |
| `img/` | The designer's top-view plan (the small map) and room pictures |

three.js 0.169.0 and jsPDF 2.5.1 load from a CDN.
