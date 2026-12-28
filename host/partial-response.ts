/*
 * Safari plays a clip or a recording only when the host can send a part of it, which Cloudflare's own
 * files cannot do.
 */
const ASKED_RANGE = /^bytes=(\d+)-(\d*)$/;

const PARTIAL_CONTENT_STATUS = 206;

const RANGE_NOT_SATISFIABLE_STATUS = 416;

function askedRangeOf(request: Request) {
  const range = request.headers.get('range') ?? '';
  return ASKED_RANGE.exec(range);
}

function lastByteOf(askedEnd: string, size: number) {
  const lastByte = size - 1;
  if (!askedEnd) {
    return lastByte;
  }
  return Math.min(Number(askedEnd), lastByte);
}

export async function partialResponseOf(request: Request, file: Response) {
  if (!file.ok) {
    return file;
  }
  const headers = new Headers(file.headers);
  headers.set('Accept-Ranges', 'bytes');
  const asked = askedRangeOf(request);
  if (!asked) {
    return new Response(file.body, { headers });
  }
  const bytes = await file.arrayBuffer();
  const size = bytes.byteLength;
  const first = Number(asked[1]);
  const last = lastByteOf(asked[2], size);
  if (first > last) {
    return new Response(null, {
      status: RANGE_NOT_SATISFIABLE_STATUS,
      headers: { 'Content-Range': `bytes */${size}` },
    });
  }
  headers.set('Content-Range', `bytes ${first}-${last}/${size}`);
  headers.delete('Content-Length');
  const part = bytes.slice(first, last + 1);
  return new Response(part, { status: PARTIAL_CONTENT_STATUS, headers });
}
