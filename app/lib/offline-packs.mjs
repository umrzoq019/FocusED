// R2-compatible offline pack manifest validation, quota checks, and SHA-256 verification.
// Zero Supabase Storage usage; packs live in Cloudflare R2 or /public/mock-packs in dev.

export function formatBytes(bytes = 0) {
  const value = Math.max(0, Number(bytes) || 0);
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function validatePackManifest(manifest) {
  if (!manifest || typeof manifest !== 'object') {
    return { valid: false, error: 'Manifest must be an object.' };
  }
  const required = ['id', 'title', 'version', 'kind', 'compressedBytes', 'unpackedBytes', 'sha256', 'url'];
  for (const field of required) {
    if (manifest[field] === undefined || manifest[field] === null || manifest[field] === '') {
      return { valid: false, error: `Missing required pack field: ${field}` };
    }
  }
  if (!/^[a-f0-9]{64}$/i.test(String(manifest.sha256))) {
    return { valid: false, error: 'sha256 must be a 64-character hex digest.' };
  }
  const compressed = Number(manifest.compressedBytes);
  const unpacked = Number(manifest.unpackedBytes);
  if (!Number.isFinite(compressed) || compressed < 0 || !Number.isFinite(unpacked) || unpacked < compressed) {
    return { valid: false, error: 'Invalid pack byte sizes.' };
  }
  const url = String(manifest.url);
  if (!url.startsWith('/') && !url.startsWith('https://')) {
    return { valid: false, error: 'Pack URL must be a relative path or HTTPS.' };
  }
  return {
    valid: true,
    pack: {
      id: String(manifest.id),
      title: String(manifest.title),
      version: String(manifest.version),
      kind: String(manifest.kind),
      compressedBytes: compressed,
      unpackedBytes: unpacked,
      compressedLabel: formatBytes(compressed),
      unpackedLabel: formatBytes(unpacked),
      sha256: String(manifest.sha256).toLowerCase(),
      url,
    },
  };
}

export async function sha256Hex(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyPackBytes(bytes, expectedSha256) {
  const actual = await sha256Hex(bytes);
  return actual === String(expectedSha256 || '').toLowerCase();
}

export async function checkStorageQuota(neededBytes = 0) {
  const required = Math.max(0, Number(neededBytes) || 0);
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
    return { supported: false, quota: null, usage: null, available: null, enoughSpace: true };
  }
  const { quota = 0, usage = 0 } = await navigator.storage.estimate();
  const available = Math.max(0, quota - usage);
  return {
    supported: true,
    quota,
    usage,
    available,
    enoughSpace: available >= required,
  };
}

export function parseContentRange(header) {
  if (!header) return null;
  const match = /^bytes\s+(\d+)-(\d+)\/(\d+|\*)$/i.exec(String(header).trim());
  if (!match) return null;
  const start = Number(match[1]);
  const end = Number(match[2]);
  const total = match[3] === '*' ? null : Number(match[3]);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return null;
  if (total !== null && (!Number.isFinite(total) || total <= end)) return null;
  return { start, end, total };
}

export function concatChunks(chunks = [], knownLength = null) {
  const total = knownLength !== null && Number.isFinite(knownLength)
    ? Math.max(0, knownLength)
    : chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    const view = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk);
    if (offset + view.byteLength > out.byteLength) {
      const grown = new Uint8Array(offset + view.byteLength);
      grown.set(out.subarray(0, offset), 0);
      grown.set(view, offset);
      return grown;
    }
    out.set(view, offset);
    offset += view.byteLength;
  }
  return offset === out.byteLength ? out : out.subarray(0, offset);
}

export async function downloadPackStream(url, options = {}) {
  const {
    fetchImpl = globalThis.fetch,
    signal,
    startByte = 0,
    initialChunks = [],
    etag = null,
    expectedBytes = 0,
    onProgress,
  } = options;

  if (typeof fetchImpl !== 'function') {
    throw new Error('Fetch API is unavailable in this context.');
  }

  let offset = Math.max(0, Math.floor(Number(startByte) || 0));
  let chunks = offset > 0 ? initialChunks.slice() : [];
  let receivedBytes = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  if (offset > 0 && receivedBytes !== offset) {
    offset = 0;
    chunks = [];
    receivedBytes = 0;
  }

  const headers = {};
  if (offset > 0) {
    headers.Range = `bytes=${offset}-`;
    if (etag) headers['If-Range'] = etag;
  }

  let res;
  try {
    res = await fetchImpl(url, { headers, signal });
  } catch (err) {
    if (err?.name === 'AbortError' || signal?.aborted) {
      return { aborted: true, chunks, receivedBytes, totalBytes: expectedBytes || null, etag, restarted: false };
    }
    throw err;
  }

  if (!res.ok) {
    if (res.status === 416 && offset > 0) {
      const restartedResult = await downloadPackStream(url, {
        fetchImpl,
        signal,
        startByte: 0,
        initialChunks: [],
        etag: null,
        expectedBytes,
        onProgress,
      });
      return { ...restartedResult, restarted: true };
    }
    throw new Error(`Download failed (${res.status}).`);
  }

  const responseEtag = res.headers?.get?.('etag') || etag || null;
  let restarted = false;
  let totalBytes = expectedBytes > 0 ? expectedBytes : null;

  if (offset > 0) {
    if (res.status === 206) {
      const range = parseContentRange(res.headers?.get?.('content-range'));
      if (!range || range.start !== offset) {
        throw new Error('Server returned an unexpected byte range.');
      }
      if (range.total !== null) totalBytes = range.total;
    } else {
      chunks = [];
      receivedBytes = 0;
      restarted = true;
      const len = Number(res.headers?.get?.('content-length') || 0);
      if (Number.isFinite(len) && len > 0) totalBytes = len;
    }
  } else {
    const len = Number(res.headers?.get?.('content-length') || 0);
    if (Number.isFinite(len) && len > 0) totalBytes = len;
  }

  if (typeof onProgress === 'function') {
    onProgress({ receivedBytes, totalBytes, restarted });
  }

  if (signal?.aborted) {
    return { aborted: true, chunks, receivedBytes, totalBytes, etag: responseEtag, restarted };
  }

  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value && value.byteLength > 0) {
          const copy = value instanceof Uint8Array ? value : new Uint8Array(value);
          chunks.push(copy);
          receivedBytes += copy.byteLength;
          if (typeof onProgress === 'function') {
            onProgress({ receivedBytes, totalBytes, restarted });
          }
        }
        if (signal?.aborted) {
          return { aborted: true, chunks, receivedBytes, totalBytes, etag: responseEtag, restarted };
        }
      }
    } catch (err) {
      if (err?.name === 'AbortError' || signal?.aborted) {
        return { aborted: true, chunks, receivedBytes, totalBytes, etag: responseEtag, restarted };
      }
      throw err;
    } finally {
      reader.releaseLock?.();
    }
  } else {
    try {
      const buf = await res.arrayBuffer();
      const bytes = new Uint8Array(buf);
      if (bytes.byteLength > 0) {
        chunks.push(bytes);
        receivedBytes += bytes.byteLength;
      }
      if (typeof onProgress === 'function') {
        onProgress({ receivedBytes, totalBytes: totalBytes || receivedBytes, restarted });
      }
    } catch (err) {
      if (err?.name === 'AbortError' || signal?.aborted) {
        return { aborted: true, chunks, receivedBytes, totalBytes, etag: responseEtag, restarted };
      }
      throw err;
    }
  }

  return {
    aborted: false,
    bytes: concatChunks(chunks, receivedBytes),
    chunks,
    receivedBytes,
    totalBytes: totalBytes || receivedBytes,
    etag: responseEtag,
    restarted,
  };
}
