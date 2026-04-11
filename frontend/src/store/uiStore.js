import { create } from 'zustand';

/**
 * UI Store — manages global UI states like the mobile sidebar toggle
 */
const useUIStore = create((set) => ({
  isSidebarOpen: false,

  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  
  closeSidebar: () => set({ isSidebarOpen: false }),
  
  openSidebar: () => set({ isSidebarOpen: true }),
}));

export default useUIStore;
