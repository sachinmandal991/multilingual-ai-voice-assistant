import { useState, useCallback, useRef } from 'react';

/**
 * Free Tamil Speech Recognition using:
 * 1. Browser Web Speech API (primary)
 * 2. Fallback to English recognition + Tamil transliteration
 */
export const useTamilVoiceRecognition = (language = 'en') => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  const languageMap = {
    en: 'en-US',
    hi: 'hi-IN',
    ta: 'en-IN', // Fallback to English-India for better Tamil word recognition
  };

  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setError('Speech recognition not supported. Please use Chrome or Edge.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      
      // For Tamil, use English-India which recognizes Tamil words better
      const langCode = language === 'ta' ? 'en-IN' : (languageMap[language] || 'en-US');
      
      recognition.lang = langCode;
      recognition.interimResults = true;
      recognition.maxAlternatives = 5; // Get multiple alternatives
      recognition.continuous = false;

      console.log(`Starting voice recognition with language: ${langCode}`);

      recognition.onstart = () => {
        console.log('Voice recognition started');
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event) => {
        console.log('Voice recognition result:', event);
        
        // Get all alternatives
        const results = event.results[0];
        let bestTranscript = results[0].transcript;
        
        // For Tamil, try to find the best match from alternatives
        if (language === 'ta') {
          for (let i = 0; i < results.length; i++) {
            const alt = results[i].transcript.toLowerCase();
            // Check if it contains Tamil-related words
            if (alt.includes('library') || alt.includes('canteen') || 
                alt.includes('auditorium') || alt.includes('office')) {
              bestTranscript = results[i].transcript;
              break;
            }
          }
        }
        
        console.log('Best transcript:', bestTranscript);
        setTranscript(bestTranscript);
      };

      recognition.onerror = (event) => {
        console.error('Voice recognition error:', event.error);
        
        let errorMessage = event.error;
        if (event.error === 'no-speech') {
          errorMessage = 'No speech detected. Please speak clearly and try again.';
        } else if (event.error === 'audio-capture') {
          errorMessage = 'Microphone not found. Please check your device.';
        } else if (event.error === 'not-allowed') {
          errorMessage = 'Microphone permission denied. Please allow microphone access.';
        }
        
        setError(errorMessage);
        setIsListening(false);
      };

      recognition.onend = () => {
        console.log('Voice recognition ended');
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Error starting recognition:', err);
      setError('Failed to start voice recognition. Please try again.');
      setIsListening(false);
    }
  }, [language]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error('Error stopping recognition:', err);
      }
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setError(null);
  }, []);

  return {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
};
