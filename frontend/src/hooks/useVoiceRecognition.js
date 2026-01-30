import { useState, useCallback, useRef, useEffect } from 'react';

export const useVoiceRecognition = (language = 'en') => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef(null);

  const languageMap = {
    en: 'en-US',
    hi: 'hi-IN',
    ta: 'ta-IN',
  };

  // Check browser support on mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      setError('Speech recognition not supported in this browser. Please use Chrome or Edge.');
    }
  }, []);

  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setError('Speech recognition not supported. Please use Chrome or Edge.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      const langCode = languageMap[language] || 'en-US';
      
      recognition.lang = langCode;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3; // Increased for better accuracy
      recognition.continuous = false;

      console.log(`Starting voice recognition with language: ${langCode}`);

      recognition.onstart = () => {
        console.log('Voice recognition started');
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event) => {
        console.log('Voice recognition result:', event);
        const current = event.resultIndex;
        const transcriptText = event.results[current][0].transcript;
        console.log('Transcript:', transcriptText);
        setTranscript(transcriptText);
      };

      recognition.onerror = (event) => {
        console.error('Voice recognition error:', event.error);
        
        // Provide specific error messages
        let errorMessage = event.error;
        if (event.error === 'no-speech') {
          errorMessage = 'No speech detected. Please try again.';
        } else if (event.error === 'audio-capture') {
          errorMessage = 'Microphone not found. Please check your device.';
        } else if (event.error === 'not-allowed') {
          errorMessage = 'Microphone permission denied. Please allow microphone access.';
        } else if (event.error === 'language-not-supported') {
          errorMessage = `${language.toUpperCase()} language not supported. Try typing instead.`;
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
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  };
};
