# MedAI Standalone Offline PWA Module

This is a self-contained module demonstrating Progressive Web App (PWA) capabilities, IndexedDB offline storage, and MongoDB synchronization.

**Important**: This module is completely separate from your main project and does not modify any existing files.

## Features
- **Offline-First**: Loads all application assets even without internet connection using Service Workers.
- **IndexedDB**: Stores healthcare data locally.
- **Automatic Sync**: Detects online status and pushes local changes to your MongoDB Cluster.
- **Conflict Resolution**: Uses `lastUpdated` timestamp logic (Latest version wins).

## Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the server folder:
   ```bash
   cd pwa-offline-module/server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the backend server:
   ```bash
   npm start
   ```
   *The server will run on http://localhost:5001 and connect to your MongoDB cluster.*

### 2. Frontend Setup
1. Open another terminal and navigate to the client folder:
   ```bash
   cd pwa-offline-module/client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the PWA in development mode:
   ```bash
   npm run dev
   ```
4. Access the app at http://localhost:5173 (or as shown in the terminal).

## Testing Offline Mode
1. Open the app and enter some health data while online. Check your MongoDB cluster.
2. In Chrome DevTools (F12), go to **Network** and check **Offline**.
3. Refresh the page. The app will load from the cache!
4. Edit the health data and save. It will save to **IndexedDB**.
5. Uncheck **Offline**. The app will automatically sync the data to your MongoDB database.
