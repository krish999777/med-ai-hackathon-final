import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, RefreshCcw, CheckCircle } from 'lucide-react';
import { syncDataToServer } from '../services/sync';

const SyncBanner = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState('idle'); // idle, syncing, success, error
  const [syncedCount, setSyncedCount] = useState(0);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerSync();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const triggerSync = async () => {
    setSyncStatus('syncing');
    try {
      const result = await syncDataToServer();
      if (result.success && result.synced > 0) {
        setSyncedCount(result.synced);
        setSyncStatus('success');
      } else {
        setSyncStatus('idle');
      }
    } catch (err) {
      setSyncStatus('error');
    } finally {
      setTimeout(() => {
        setSyncStatus('idle');
        setSyncedCount(0);
      }, 4000);
    }
  };

  if (isOnline && syncStatus === 'idle') return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1000,
      padding: '0.75rem 1.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.75rem',
      fontSize: '0.875rem',
      fontWeight: '500',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      backgroundColor: !isOnline ? 'rgba(255, 92, 122, 0.15)' : 'rgba(0, 212, 168, 0.15)',
      color: !isOnline ? '#ff5c7a' : '#00d4a8',
      borderBottom: `1px solid ${!isOnline ? 'rgba(255, 92, 122, 0.3)' : 'rgba(0, 212, 168, 0.3)'}`,
      backdropFilter: 'blur(12px)',
    }}>
      {!isOnline ? (
        <>
          <WifiOff size={18} />
          <span>Offline Mode: You can still save health data history locally.</span>
        </>
      ) : syncStatus === 'syncing' ? (
        <>
          <RefreshCcw size={18} className="animate-spin" />
          <span>Back online — Merging history logs with MongoDB...</span>
        </>
      ) : syncStatus === 'success' ? (
        <>
          <CheckCircle size={18} />
          <span>Success! Merged {syncedCount} offline record{syncedCount > 1 ? 's' : ''} to MongoDB.</span>
        </>
      ) : null}
      
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default SyncBanner;
