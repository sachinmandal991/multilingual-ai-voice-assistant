import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Send, Loader2 } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { useTamilVoiceRecognition } from '../../hooks/useTamilVoiceRecognition';
import { useFreeTamilTTS } from '../../hooks/useFreeTamilTTS';
import { chatService } from '../../services/api';

const VoiceAssistant = () => {
  const [inputText, setInputText] = useState('');
  const { language, addMessage, setProcessing, isProcessing, setHighlightedLocation, userLocation } = useAppStore();
  const { isListening, transcript, error, startListening, stopListening, resetTranscript } = useTamilVoiceRecognition(language);
  const { speak, isSpeaking, voicesLoaded, availableVoices } = useFreeTamilTTS(language);

  useEffect(() => {
    if (transcript) {
      setInputText(transcript);
    }
  }, [transcript]);

  const handleSendQuery = async (query) => {
    if (!query.trim() || isProcessing) return;

    const userMessage = { role: 'user', content: query };
    addMessage(userMessage);
    setInputText('');
    resetTranscript();
    setProcessing(true);

    try {
      const response = await chatService.sendQuery(query, language, undefined, userLocation || undefined);
      
      console.log('📥 Response received:', response.response);
      console.log('🌐 Current language:', language);
      console.log('🔊 Voices loaded:', voicesLoaded);
      console.log('🎤 Available Tamil voices:', availableVoices.filter(v => v.lang.includes('ta')).length);
      
      const assistantMessage = {
        role: 'assistant',
        content: response.response,
        intent: response.intent,
        location: response.location,
      };
      
      addMessage(assistantMessage);
      
      if (response.location) {
        setHighlightedLocation(response.location);
      }
      
      // Speak the response
      console.log('🔊 Calling speak() with:', response.response.substring(0, 50));
      speak(response.response);
    } catch (error) {
      console.error('Error sending query:', error);
      addMessage({
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        error: true,
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
      // Don't auto-send, let user review and edit the transcript
    } else {
      startListening();
    }
  };

  return (
    <div className="relative">
      {/* Voice Button - Floating - COMMENTED OUT (using inline mic icon instead) */}
      {/* <motion.button
        onClick={handleVoiceToggle}
        disabled={isProcessing}
        className={`
          fixed bottom-8 right-8 z-50 w-16 h-16 rounded-full
          flex items-center justify-center shadow-2xl
          transition-all duration-300
          ${isListening 
            ? 'bg-red-500 hover:bg-red-600' 
            : 'bg-gradient-to-br from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800'
          }
          ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={isListening ? { scale: [1, 1.2, 1] } : {}}
        transition={{ repeat: isListening ? Infinity : 0, duration: 1.5 }}
      >
        {isListening ? (
          <MicOff className="w-7 h-7 text-white" />
        ) : (
          <Mic className="w-7 h-7 text-white" />
        )}
        
        {isListening && (
          <motion.div
            className="absolute inset-0 rounded-full bg-red-400"
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          />
        )}
      </motion.button> */}

      {/* Input Area */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendQuery(inputText)}
              placeholder={isListening ? 'Listening...' : 'Type your question...'}
              disabled={isProcessing || isListening}
              className="
                w-full px-4 py-3 pr-12 rounded-xl
                bg-gray-50 dark:bg-gray-900
                border border-gray-200 dark:border-gray-700
                focus:outline-none focus:ring-2 focus:ring-primary-500
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200
              "
            />
            
            {/* Voice Input Icon */}
            <motion.button
              onClick={handleVoiceToggle}
              disabled={isProcessing}
              className={`
                absolute right-2 top-1/2 -translate-y-1/2
                p-2 rounded-lg transition-all duration-200
                ${isListening 
                  ? 'bg-red-500 hover:bg-red-600' 
                  : 'bg-primary-500 hover:bg-primary-600'
                }
                ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
              `}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              animate={isListening ? { scale: [1, 1.1, 1] } : {}}
              transition={{ repeat: isListening ? Infinity : 0, duration: 1 }}
            >
              {isListening ? (
                <MicOff className="w-5 h-5 text-white" />
              ) : (
                <Mic className="w-5 h-5 text-white" />
              )}
            </motion.button>
          </div>
          
          <motion.button
            onClick={() => handleSendQuery(inputText)}
            disabled={!inputText.trim() || isProcessing}
            className="
              p-3 rounded-xl bg-primary-500 hover:bg-primary-600
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors duration-200
            "
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isProcessing ? (
              <Loader2 className="w-6 h-6 text-white animate-spin" />
            ) : (
              <Send className="w-6 h-6 text-white" />
            )}
          </motion.button>
        </div>
        
        {isListening && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-sm text-red-500 flex items-center gap-2"
          >
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            Recording... Click the mic button when done
          </motion.div>
        )}
        
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-sm text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 px-3 py-2 rounded-lg"
          >
            ⚠️ {error}
          </motion.div>
        )}
        
        {language === 'ta' && voicesLoaded && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg"
          >
            ✅ {availableVoices.filter(v => v.lang.includes('ta')).length} Tamil voices loaded - Ready!
          </motion.div>
        )}
        
        {language === 'ta' && !voicesLoaded && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-lg"
          >
            🔄 Loading Tamil voices...
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default VoiceAssistant;
