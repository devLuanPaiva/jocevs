import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { convertToPng } from './convert-to-png';

const PNG_SIGNATURE = '89504e470d0a1a0a';
const WIDTH = 40;
const HEIGHT = 30;

async function createWebp(): Promise<ArrayBuffer> {
  const buffer = await sharp({
    create: { width: WIDTH, height: HEIGHT, channels: 4, background: '#cc3322' },
  })
    .webp({ quality: 78 })
    .toBuffer();
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
}

describe('convertToPng', () => {
  it('turns a webp photo into a png with the same size', async () => {
    const png = await convertToPng(await createWebp());

    expect(png.subarray(0, 8).toString('hex')).toBe(PNG_SIGNATURE);
    const { width, height, format } = await sharp(png).metadata();
    expect({ width, height, format }).toEqual({ width: WIDTH, height: HEIGHT, format: 'png' });
  });

  it('rejects a file that is not an image', async () => {
    await expect(convertToPng(new TextEncoder().encode('not an image').buffer)).rejects.toThrow();
  });
});
