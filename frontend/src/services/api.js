import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:5000/ws/announcements';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const chatService = {
  sendQuery: async (query, language, sessionId, userLocation) => {
    const payload = { query, language, sessionId };
    if (userLocation) {
      payload.userLocation = userLocation;
    }
    const { data } = await api.post('/chat', payload);
    return data;
  },
  
  getSuggestions: async (intent, language) => {
    const { data } = await api.get('/suggestions', { params: { intent, language } });
    return data;
  },
};

export const announcementService = {
  getAll: async (language, priority) => {
    const { data } = await api.get('/announcements', { params: { language, priority } });
    return data;
  },
  
  create: async (announcement) => {
    const { data } = await api.post('/announcements', announcement);
    return data;
  },
  
  update: async (id, updates) => {
    const { data } = await api.patch(`/announcements/${id}`, updates);
    return data;
  },
  
  delete: async (id) => {
    const { data } = await api.delete(`/announcements/${id}`);
    return data;
  },
};

export const locationService = {
  getAll: async () => {
    const { data } = await api.get('/locations');
    return data;
  },
  
  getByName: async (name) => {
    const { data } = await api.get(`/locations/${name}`);
    return data;
  },
};

export const analyticsService = {
  getStats: async (startDate, endDate) => {
    const { data } = await api.get('/analytics', { params: { startDate, endDate } });
    return data;
  },
};

// WebSocket connection
export const createWebSocketConnection = (onMessage, onError) => {
  const ws = new WebSocket(WS_URL);
  
  ws.onopen = () => {
    console.log('WebSocket connected');
  };
  
  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (error) {
      console.error('WebSocket message error:', error);
    }
  };
  
  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
    onError?.(error);
  };
  
  ws.onclose = () => {
    console.log('WebSocket disconnected');
    // Reconnect after 5 seconds
    setTimeout(() => createWebSocketConnection(onMessage, onError), 5000);
  };
  
  return ws;
};

export default api;
