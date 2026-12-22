/**
 * The creator's owner key for a tree, kept in this browser only.
 * It arrives once when the tree is planted, or from the private owner link
 * (`/tree/<id>#key=…` — the part after # is never sent to the server).
 */

const storageKey = (treeId: string) => `gift-tree:owner:${treeId}`;

export function getOwnerKey(treeId: string): string | null {
  try {
    return localStorage.getItem(storageKey(treeId));
  } catch {
    return null;
  }
}

export function saveOwnerKey(treeId: string, key: string) {
  try {
    localStorage.setItem(storageKey(treeId), key);
  } catch {
    /* private mode: the owner link still works */
  }
}

export function forgetOwnerKey(treeId: string) {
  try {
    localStorage.removeItem(storageKey(treeId));
  } catch {
    /* ignore */
  }
}

/** Read a key from `#key=…`, store it, and tidy it out of the address bar. */
export function takeOwnerKeyFromHash(treeId: string): string | null {
  const m = window.location.hash.match(/(?:^#|&)key=([A-Za-z0-9_-]{16,100})/);
  if (!m) return null;
  saveOwnerKey(treeId, m[1]);
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  return m[1];
}

export const ownerLink = (origin: string, treeId: string, key: string) => `${origin}/tree/${treeId}#key=${key}`;
