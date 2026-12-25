import { openDB } from 'idb';

const DB_NAME = 'focused_byo_pdf_vault_v1';
const DB_VERSION = 1;
const STORE_NAME = 'files';

function getDb() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('addedAt', 'addedAt');
      }
    },
  });
}

export async function computeSha256Hex(buffer) {
  const hash = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function listVaultFiles() {
  const db = await getDb();
  const rows = await db.getAll(STORE_NAME);
  return rows
    .map(({ bytes, ...meta }) => meta)
    .sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
}

export async function getVaultFile(id) {
  const db = await getDb();
  return db.get(STORE_NAME, id);
}

export async function saveVaultFile({ name, kind = 'qp', bytes, pageCount = 0 }) {
  if (!(bytes instanceof ArrayBuffer) || bytes.byteLength === 0) {
    throw new Error('Select a non-empty PDF file.');
  }
  const sha256 = await computeSha256Hex(bytes);
  const record = {
    id: crypto.randomUUID ? crypto.randomUUID() : `pdf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: String(name || 'Untitled.pdf').slice(0, 180),
    kind: ['qp', 'ms', 'notes'].includes(kind) ? kind : 'qp',
    size: bytes.byteLength,
    pageCount: Number.isInteger(pageCount) && pageCount > 0 ? pageCount : 0,
    sha256,
    addedAt: Date.now(),
    bytes,
  };
  const db = await getDb();
  await db.put(STORE_NAME, record);
  const { bytes: _bytes, ...meta } = record;
  return meta;
}

export async function deleteVaultFile(id) {
  const db = await getDb();
  await db.delete(STORE_NAME, id);
}

export function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
