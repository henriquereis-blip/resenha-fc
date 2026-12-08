/** Armazém de saves em IndexedDB (o localStorage tem teto de ~5 MB e o mundo grande passa disso). */
const BANCO = 'manager-fc', LOJA = 'saves';

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, erro) => {
    const r = indexedDB.open(BANCO, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(LOJA); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
}

export async function gravar(chave: string, texto: string): Promise<boolean> {
  try {
    const db = await abrir();
    return await new Promise((ok) => {
      const t = db.transaction(LOJA, 'readwrite');
      t.objectStore(LOJA).put(texto, chave);
      t.oncomplete = () => { db.close(); ok(true); };
      t.onerror = t.onabort = () => { db.close(); ok(false); };
    });
  } catch { return false; }
}

export async function ler(chave: string): Promise<string | null> {
  try {
    const db = await abrir();
    return await new Promise((ok) => {
      const q = db.transaction(LOJA, 'readonly').objectStore(LOJA).get(chave);
      q.onsuccess = () => { db.close(); ok(typeof q.result === 'string' ? q.result : null); };
      q.onerror = () => { db.close(); ok(null); };
    });
  } catch { return null; }
}
