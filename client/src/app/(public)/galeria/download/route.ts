import type { NextRequest } from 'next/server';
import { resolvePhotoUrl } from '@/features/games/lib/photo-url';
import {
  convertToPng,
  PNG_CONTENT_TYPE,
  PNG_EXTENSION,
} from '@/features/gallery/lib/convert-to-png';
import { parseDownloadRequest } from '@/features/gallery/lib/photo-download';

const NOT_FOUND_STATUS = 404;
const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';

function notFound(): Response {
  return new Response('Foto não encontrada.', { status: NOT_FOUND_STATUS });
}

async function fetchOriginal(storedKey: string): Promise<ArrayBuffer | null> {
  const sourceUrl = resolvePhotoUrl(storedKey, 'large');
  const upstream = sourceUrl ? await fetch(sourceUrl).catch(() => null) : null;
  return upstream?.ok ? upstream.arrayBuffer().catch(() => null) : null;
}

async function convertOriginal(storedKey: string): Promise<Buffer | null> {
  const original = await fetchOriginal(storedKey);
  return original ? convertToPng(original).catch(() => null) : null;
}

export async function GET(request: NextRequest): Promise<Response> {
  const download = parseDownloadRequest(request.nextUrl.searchParams);
  const png = download ? await convertOriginal(download.key) : null;
  if (!download || !png) {
    return notFound();
  }
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': PNG_CONTENT_TYPE,
      'Content-Disposition': `attachment; filename="${download.fileName}${PNG_EXTENSION}"`,
      'Cache-Control': IMMUTABLE_CACHE_CONTROL,
    },
  });
}
