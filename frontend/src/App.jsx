import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Globe, Menu } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './i18n/config';
import { useAppStore } from './store/appStore';
import ChatMessages from './components/chat/ChatMessages';
import VoiceAssistant from './components/chat/VoiceAssistant';
import CampusMap from './components/map/CampusMapLeaflet';
import AnnouncementsPanel from './components/announcements/AnnouncementsPanel';

function App() {
  const { theme, setTheme, language, setLanguage, isSidebarOpen, toggleSidebar } = useAppStore();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    i18n.changeLanguage(language);
  }, [language, i18n]);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      {/* Header - Fixed */}
      <header className="fixed top-0 left-0 right-0 bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <motion.div
                className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
              >
                <span className="text-white font-bold text-xl">🎓</span>
              </motion.div>
              <div>
                <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                  Campus AI Assistant
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Intelligent Navigation System
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              {/* Language Selector */}
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                {['en', 'hi', 'ta'].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleLanguageChange(lang)}
                    className={`
                      px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200
                      ${language === lang
                        ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                      }
                    `}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Theme Toggle */}
              <motion.button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-yellow-500" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-700" />
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Offset by header height (64px + 1px border) */}
      <main className="pt-[65px] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Section - Takes 2 columns */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 flex flex-col h-[calc(100vh-200px)] scroll-mt-[65px]">
              <ChatMessages />
              <VoiceAssistant />
            </div>
          </div>

          {/* Right Sidebar - Map & Announcements */}
          <div className="space-y-6">
            <CampusMap />
            <AnnouncementsPanel />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-8 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>© 2024 Campus AI Assistant. Powered by Advanced NLP & AI</p>
      </footer>
    </div>
  );
}

export default App;
