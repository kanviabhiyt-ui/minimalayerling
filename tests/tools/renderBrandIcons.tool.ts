import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { it } from "vitest";

function encodeIco(images: { size: number; png: Buffer }[]) {
  const directory = Buffer.alloc(6 + images.length * 16);
  directory.writeUInt16LE(0, 0);
  directory.writeUInt16LE(1, 2);
  directory.writeUInt16LE(images.length, 4);
  let offset = directory.length;
  images.forEach((image, index) => {
    const entry = 6 + index * 16;
    directory[entry] = image.size >= 256 ? 0 : image.size;
    directory[entry + 1] = image.size >= 256 ? 0 : image.size;
    directory.writeUInt16LE(1, entry + 4);
    directory.writeUInt16LE(32, entry + 6);
    directory.writeUInt32LE(image.png.length, entry + 8);
    directory.writeUInt32LE(offset, entry + 12);
    offset += image.png.length;
  });
  return Buffer.concat([directory, ...images.map((image) => image.png)]);
}

const brand = "apps/web/public/assets/layerling";
const logo = readFileSync(brand + "/layerling-logo.svg", "utf8");

function tile(inset: number, radius: number) {
  const width = 104 - 2 * inset;
  const mark = logo
    .replace('width="104" height="48"', `x="${inset}" y="0" width="${width}" height="104"`)
    .replace('fill="#484e56"', 'fill="#edf1f5"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 104" width="104" height="104" role="img" aria-label="minimalayerling">
  <rect width="104" height="104" rx="${radius}" fill="#365772"/>
  ${mark.trim()}
</svg>\n`;
}

function png(svg: string, size: number) {
  return sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png().toBuffer();
}

it("renders the Toolpath app icons from the header mark", async () => {
  const regular = tile(10, 21);
  writeFileSync(brand + "/layerling-icon.svg", regular);
  for (const size of [192, 512]) {
    writeFileSync(`${brand}/layerling-icon-${size}.png`, await png(regular, size));
  }
  writeFileSync(brand + "/apple-touch-icon.png", await png(tile(12, 0), 180));
  writeFileSync(brand + "/layerling-icon-maskable-512.png", await png(tile(17, 0), 512));
  const sizes = [16, 20, 24, 32, 48, 64, 128, 256];
  const images = await Promise.all(sizes.map(async size => ({ size, png: await png(regular, size) })));
  writeFileSync("apps/web/public/favicon.ico", encodeIco(images));
});
