/**
 * The creator's owner key for a tree, kept in this browser.
 *
 * Every planted tree gets a key like "abcd234xyz-k7qm-x2pa-9rtf" (shown in
 * capitals). Its creator can type it under "Plant your own tree → My tree" on
 * any device, or open the private link `/tree/<id>#key=…` (the part after #
 * is never sent to the server). This browser also remembers the trees it owns.
 */

const storageKey = (treeId: string) => `gift-tree:owner:${treeId}`;
const LIST_KEY = "gift-tree:my-trees";

export interface MyTree {
  id: string;
  name: string;
}

export function getOwnerKey(treeId: string): string | null {
  try {
    return localStorage.getItem(storageKey(treeId));
  } catch {
    return null;
  }
}

export function saveOwnerKey(treeId: string, key: string, name?: string) {
  try {
    localStorage.setItem(storageKey(treeId), key);
    if (name) rememberTree({ id: treeId, name });
  } catch {
    /* private mode: the key and the private link still work */
  }
}

export function forgetOwnerKey(treeId: string) {
  try {
    localStorage.removeItem(storageKey(treeId));
    localStorage.setItem(LIST_KEY, JSON.stringify(getMyTrees().filter((t) => t.id !== treeId)));
  } catch {
    /* ignore */
  }
}

/** Trees this browser holds a key for, most recent first. */
export function getMyTrees(): MyTree[] {
  try {
    const list = JSON.parse(localStorage.getItem(LIST_KEY) ?? "[]") as MyTree[];
    return Array.isArray(list) ? list.filter((t) => t && typeof t.id === "string" && getOwnerKey(t.id)) : [];
  } catch {
    return [];
  }
}

export function rememberTree(tree: MyTree) {
  try {
    const rest = getMyTrees().filter((t) => t.id !== tree.id);
    localStorage.setItem(LIST_KEY, JSON.stringify([tree, ...rest].slice(0, 20)));
  } catch {
    /* ignore */
  }
}

/** Read a key from `#key=…`, store it, and tidy it out of the address bar. */
export function takeOwnerKeyFromHash(treeId: string): string | null {
  const m = window.location.hash.match(/(?:^#|&)key=([A-Za-z0-9_-]{16,100})/);
  if (!m) return null;
  const key = m[1].includes("-") ? m[1].toLowerCase() : m[1];
  saveOwnerKey(treeId, key);
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  return key;
}

export const ownerLink = (origin: string, treeId: string, key: string) => `${origin}/tree/${treeId}#key=${key}`;

/** How keys are shown: capitals are easier to read and type back. */
export const displayKey = (key: string) => (key.includes("-") ? key.toUpperCase() : key);
