import axios from 'axios';
import { getUnsyncedRecords, markAsSynced } from './db';

const API_URL = 'http://localhost:5001';

/**
 * syncDataToServer
 * Iterates through every unique history record and syncs to MongoDB.
 */
export const syncDataToServer = async () => {
  if (!navigator.onLine) return { success: false, message: 'Offline' };

  const unsynced = await getUnsyncedRecords();
  if (unsynced.length === 0) return { success: true, message: 'No data to sync', synced: 0 };

  let syncedCount = 0;
  let errorCount = 0;

  for (const record of unsynced) {
    try {
      // Stripping local IndexedDB fields before sending to server
      const { _synced, _lastSyncAttempt, id, ...payload } = record;
      
      const response = await axios.post(`${API_URL}/sync`, payload);
      
      if (response.data.success) {
        // Option B: Mark this specific unique ID as synced
        await markAsSynced(record.id);
        syncedCount++;
      }
    } catch (error) {
      console.error(`Sync failed for log ID ${record.id}:`, error.message);
      errorCount++;
    }
  }

  return { 
    success: errorCount === 0, 
    synced: syncedCount, 
    failed: errorCount 
  };
};
