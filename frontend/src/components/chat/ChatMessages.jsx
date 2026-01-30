import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, User, MapPin } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { format } from 'date-fns';

const ChatMessages = () => {
  const { messages } = useAppStore();
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (messages.length > 0 && messagesEndRef.current && containerRef.current) {
      const container = containerRef.current;
      const element = messagesEndRef.current;
      const elementTop = element.offsetTop;
      container.scrollTo({ top: elementTop, behavior: 'smooth' });
    }
  }, [messages.length]);

  return (
    <div ref={containerRef} className="flex-1 min-h-[400px] overflow-y-auto p-6 space-y-4">
      <AnimatePresence>
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center h-full text-center"
          >
            <Bot className="w-16 h-16 text-primary-500 mb-4 animate-float" />
            <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
              Welcome to Campus AI Assistant
            </h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md">
              Ask me anything about campus locations, timings, facilities, or announcements.
              You can type or use voice input.
            </p>
          </motion.div>
        ) : (
          messages.map((message, index) => (
            <motion.div
              key={message.id || index}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
              )}
              
              <div
                className={`
                  max-w-[70%] rounded-2xl px-4 py-3 shadow-sm
                  ${message.role === 'user'
                    ? 'bg-primary-500 text-white'
                    : message.error
                    ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
                    : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700'
                  }
                `}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {message.content}
                </p>
                
                {message.location && (
                  <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700 flex items-center gap-2 text-xs">
                    <MapPin className="w-4 h-4" />
                    <span className="capitalize">{message.location}</span>
                  </div>
                )}
                
                {message.timestamp && (
                  <div className="mt-1 text-xs opacity-70">
                    {format(new Date(message.timestamp), 'HH:mm')}
                  </div>
                )}
              </div>
              
              {message.role === 'user' && (
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
              )}
            </motion.div>
          ))
        )}
      </AnimatePresence>
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessages;
