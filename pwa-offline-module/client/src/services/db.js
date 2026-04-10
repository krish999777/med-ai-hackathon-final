import { openDB } from 'idb';

const DB_NAME = 'medai-standalone-offline';
const DB_VERSION = 2; // Incremented for schema change
const STORE_NAME = 'health-records';

export const getDB = () =>
  openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      // If store exists and we're upgrading, we might need to recreate it for the new keyPath
      if (oldVersion < 2 && db.objectStoreNames.contains(STORE_NAME)) {
        db.deleteObjectStore(STORE_NAME);
      }
      
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        // Option B: Multi-record history using auto-incrementing ID
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    },
  });

/**
 * Save record to IndexedDB
 * In Option B, this creates a NEW row every time.
 */
export const saveRecordLocally = async (data) => {
  try {
    const db = await getDB();
    await db.add(STORE_NAME, {
      ...data,
      _synced: false,
      _lastSyncAttempt: null,
      savedAt: new Date().toISOString()
    });
    console.log('✅ History record saved to IndexedDB');
  } catch (error) {
    console.error('❌ Failed to save to IndexedDB:', error);
    throw error;
  }
};

/**
 * Get the latest record for a specific user
 */
export const getLatestRecordLocally = async (userId) => {
  const db = await getDB();
  const all = await db.getAll(STORE_NAME);
  const userRecords = all.filter(r => r.userId === userId);
  return userRecords.length > 0 ? userRecords[userRecords.length - 1] : null;
};

/**
 * Mark a specific record (by its unique DB id) as synced
 */
export const markAsSynced = async (id) => {
  const db = await getDB();
  const record = await db.get(STORE_NAME, id);
  if (record) {
    await db.put(STORE_NAME, {
      ...record,
      _synced: true,
      _lastSyncAt: new Date().toISOString()
    });
  }
};

/**
 * Get all unsynced records
 */
export const getUnsyncedRecords = async () => {
  const db = await getDB();
  const all = await db.getAll(STORE_NAME);
  return all.filter(r => !r._synced);
};
