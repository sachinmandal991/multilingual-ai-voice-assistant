import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, AlertTriangle, Info, X } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { announcementService, createWebSocketConnection } from '../../services/api';
import { format } from 'date-fns';

const priorityConfig = {
  emergency: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-500' },
  high: { icon: Bell, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-500' },
  medium: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-500' },
  low: { icon: Info, color: 'text-gray-500', bg: 'bg-gray-50 dark:bg-gray-900/20', border: 'border-gray-500' },
};

const AnnouncementsPanel = () => {
  const { announcements, setAnnouncements, addAnnouncement, language } = useAppStore();

  useEffect(() => {
    // Fetch initial announcements
    const fetchAnnouncements = async () => {
      try {
        const data = await announcementService.getAll(language);
        setAnnouncements(data);
      } catch (error) {
        console.error('Error fetching announcements:', error);
      }
    };

    fetchAnnouncements();

    // Setup WebSocket for real-time updates
    const ws = createWebSocketConnection(
      (data) => {
        if (data.type === 'announcement' || data.type === 'emergency') {
          addAnnouncement(data.data);
          
          // Show browser notification for emergency
          if (data.type === 'emergency' && 'Notification' in window) {
            Notification.requestPermission().then(permission => {
              if (permission === 'granted') {
                new Notification('Emergency Alert', {
                  body: data.data.message,
                  icon: '/logo192.png',
                  tag: 'emergency'
                });
              }
            });
          }
        }
      },
      (error) => console.error('WebSocket error:', error)
    );

    return () => ws.close();
  }, [language, setAnnouncements, addAnnouncement]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary-500" />
          Announcements
        </h2>
        {announcements.length > 0 && (
          <span className="px-2 py-1 text-xs font-semibold bg-primary-500 text-white rounded-full">
            {announcements.length}
          </span>
        )}
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        <AnimatePresence>
          {announcements.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 text-gray-500 dark:text-gray-400"
            >
              <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No announcements at the moment</p>
            </motion.div>
          ) : (
            announcements.map((announcement, index) => {
              const config = priorityConfig[announcement.priority] || priorityConfig.medium;
              const Icon = config.icon;

              return (
                <motion.div
                  key={announcement._id || index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  className={`
                    ${config.bg} border-l-4 ${config.border}
                    rounded-lg p-4 shadow-sm
                    hover:shadow-md transition-shadow duration-200
                  `}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`w-5 h-5 ${config.color} flex-shrink-0 mt-0.5`} />
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
                        {announcement.message}
                      </p>
                      
                      <div className="mt-2 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                        <span className="capitalize font-medium">
                          {announcement.priority}
                        </span>
                        <span>•</span>
                        <span>
                          {format(new Date(announcement.createdAt), 'MMM dd, HH:mm')}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AnnouncementsPanel;
