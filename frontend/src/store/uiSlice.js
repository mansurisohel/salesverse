import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: false, // mobile: open/close; desktop: always visible via CSS
    sidebarCollapsed: localStorage.getItem('crm-sidebar-collapsed') === 'true', // desktop: icon-only mode
    theme: localStorage.getItem('crm-theme') || 'light',
  },
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    openSidebar:   (state) => { state.sidebarOpen = true; },
    closeSidebar:  (state) => { state.sidebarOpen = false; },
    toggleSidebarCollapsed: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      localStorage.setItem('crm-sidebar-collapsed', String(state.sidebarCollapsed));
    },
    setTheme:      (state, action) => { state.theme = action.payload; },
  },
});

export const { toggleSidebar, openSidebar, closeSidebar, toggleSidebarCollapsed, setTheme } = uiSlice.actions;
export default uiSlice.reducer;
