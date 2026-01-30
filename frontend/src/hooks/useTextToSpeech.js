import { useState, useCallback, useRef, useEffect } from 'react';

export const useTextToSpeech = (language = 'en') => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);
  const synthRef = useRef(window.speechSynthesis);

  const languageMap = {
    en: 'en-US',
    hi: 'hi-IN',
    ta: 'ta-IN',
  };

  // Load available voices
  useEffect(() => {
    const loadVoices = () => {
      const voices = synthRef.current.getVoices();
      setAvailableVoices(voices);
      console.log('Available voices:', voices.map(v => `${v.name} (${v.lang})`));
    };

    loadVoices();
    if (synthRef.current.onvoiceschanged !== undefined) {
      synthRef.current.onvoiceschanged = loadVoices;
    }
  }, []);

  const speak = useCallback((text) => {
    if (!text) return;

    // Cancel any ongoing speech
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const langCode = languageMap[language] || 'en-US';
    utterance.lang = langCode;
    
    // Try to find a voice for the selected language
    const voices = synthRef.current.getVoices();
    const languageVoice = voices.find(voice => voice.lang.startsWith(language));
    
    if (languageVoice) {
      utterance.voice = languageVoice;
      console.log(`Using voice: ${languageVoice.name} for ${langCode}`);
    } else {
      console.warn(`No voice found for ${langCode}, using default`);
    }
    
    utterance.rate = 0.9; // Slightly slower for better clarity
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      console.log('TTS started');
      setIsSpeaking(true);
    };
    
    utterance.onend = () => {
      console.log('TTS ended');
      setIsSpeaking(false);
    };
    
    utterance.onerror = (event) => {
      console.error('TTS error:', event);
      setIsSpeaking(false);
    };

    try {
      synthRef.current.speak(utterance);
    } catch (error) {
      console.error('Error speaking:', error);
      setIsSpeaking(false);
    }
  }, [language]);

  const stop = useCallback(() => {
    synthRef.current.cancel();
    setIsSpeaking(false);
  }, []);

  return {
    speak,
    stop,
    isSpeaking,
    availableVoices,
  };
};
