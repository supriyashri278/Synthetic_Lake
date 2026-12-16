export type DatasetType =
  | "bank"
  | "credit_card"
  | "nse"
  | "support"
  | "complaints"
  | "email";

export interface DeletedDatasetRecord {
  id: number;
  name: string | null;
  dataset_type: DatasetType;
  deleted_at: string;
}

const STORAGE_PREFIX = "slk_deleted_library";

function storageKey(userId: number) {
  return `${STORAGE_PREFIX}:${userId}`;
}

export function getDeletedLibrary(userId: number): DeletedDatasetRecord[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as DeletedDatasetRecord[];
  } catch {
    return [];
  }
}

export function addToDeletedLibrary(userId: number, record: DeletedDatasetRecord) {
  if (typeof window === "undefined") {
    return;
  }
  const existing = getDeletedLibrary(userId);
  const filtered = existing.filter((entry) => entry.id !== record.id);
  const updated = [record, ...filtered].slice(0, 20);
  window.localStorage.setItem(storageKey(userId), JSON.stringify(updated));
}

export function clearDeletedLibrary(userId: number) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(storageKey(userId));
}
