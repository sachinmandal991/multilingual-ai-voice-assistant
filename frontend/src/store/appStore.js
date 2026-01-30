import { create } from 'zustand';

export const useAppStore = create((set, get) => ({
  // UI State
  theme: 'light',
  language: 'en',
  isSidebarOpen: true,
  
  // Chat State
  messages: [],
  isProcessing: false,
  highlightedLocation: null,
  userLocation: null,
  
  // Announcements
  announcements: [],
  unreadCount: 0,
  
  // User
  user: null,
  
  // Actions
  setTheme: (theme) => set({ theme }),
  setLanguage: (language) => set({ language }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, { ...message, id: Date.now(), timestamp: new Date() }]
  })),
  
  setProcessing: (isProcessing) => set({ isProcessing }),
  
  setHighlightedLocation: (location) => set({ highlightedLocation: location }),
  
  setUserLocation: (location) => set({ userLocation: location }),
  
  setAnnouncements: (announcements) => set({ 
    announcements,
    unreadCount: announcements.filter(a => !a.read).length
  }),
  
  addAnnouncement: (announcement) => set((state) => ({
    announcements: [announcement, ...state.announcements],
    unreadCount: state.unreadCount + 1
  })),
  
  markAnnouncementRead: (id) => set((state) => ({
    announcements: state.announcements.map(a => 
      a._id === id ? { ...a, read: true } : a
    ),
    unreadCount: Math.max(0, state.unreadCount - 1)
  })),
  
  setUser: (user) => set({ user }),
  
  clearMessages: () => set({ messages: [] }),
}));
