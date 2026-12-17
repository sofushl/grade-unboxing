import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

export const ICON_SIZES = [16, 32, 48, 96, 128] as const;

const SVG_PATH = path.join(import.meta.dirname, 'icon.svg');

async function writeSize(iconDir: string, svg: Buffer, size: number): Promise<void> {
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
  await writeFile(path.join(iconDir, `${size}.png`), png);
}

export async function renderIcons(wxt: {
  readonly config: { readonly outDir: string };
}): Promise<void> {
  const svg = await readFile(SVG_PATH);
  const iconDir = path.join(wxt.config.outDir, 'icon');
  await mkdir(iconDir, { recursive: true });
  await Promise.all(
    ICON_SIZES.map(async (size) => {
      await writeSize(iconDir, svg, size);
    }),
  );
}
