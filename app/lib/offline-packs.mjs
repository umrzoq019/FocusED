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
