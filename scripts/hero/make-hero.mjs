// Builds the hero image (public/screenshots/hero@2x.png): a full-screen
// capture put into the MacBook frame (public/mockups/macbook.png).
//
//   pnpm hero                      uses scripts/hero/desktop.png
//   pnpm hero path/to/capture.png  uses a different capture
//
// The capture must be a full 14" MacBook Pro screen (3024 × 1964, Cmd+Shift+3),
// with the menu bar. The notch of the frame covers the middle of the menu bar.
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "../..");
const capture = path.resolve(process.argv[2] ?? path.join(root, "scripts/hero/desktop.png"));
const frame = path.join(root, "public/mockups/macbook.png");
const output = path.join(root, "public/screenshots/hero@2x.png");

// Display area inside the 1866 × 1127 frame.
const SCREEN = { left: 190, top: 28, width: 1486, height: 965, radius: 24 };
// Camera notch, part of the frame. It must stay above the capture.
const NOTCH = { left: 843, top: 28, width: 180, height: 31, radius: 9 };

const svg = (w, h, body) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);

// Round the top corners of the display only, as on the real hardware.
const { width: sw, height: sh, radius: sr } = SCREEN;
const screen = await sharp(capture)
  .resize(sw, sh, { fit: "cover", position: "top" })
  .composite([
    {
      input: svg(sw, sh, `<path d="M0 ${sh}V${sr}a${sr} ${sr} 0 0 1 ${sr}-${sr}H${sw - sr}a${sr} ${sr} 0 0 1 ${sr} ${sr}V${sh}z"/>`),
      blend: "dest-in",
    },
  ])
  .png()
  .toBuffer();

// Round the bottom corners of the notch.
const { width: nw, height: nh, radius: nr } = NOTCH;
const notch = await sharp(frame)
  .extract({ left: NOTCH.left, top: NOTCH.top, width: nw, height: nh })
  .composite([
    {
      input: svg(nw, nh, `<path d="M0 0H${nw}V${nh - nr}a${nr} ${nr} 0 0 1-${nr} ${nr}H${nr}a${nr} ${nr} 0 0 1-${nr}-${nr}z"/>`),
      blend: "dest-in",
    },
  ])
  .png()
  .toBuffer();

await sharp(frame)
  .composite([
    { input: screen, left: SCREEN.left, top: SCREEN.top },
    { input: notch, left: NOTCH.left, top: NOTCH.top },
  ])
  .png({ compressionLevel: 9 })
  .toFile(output);

console.log(`Wrote ${output}`);
