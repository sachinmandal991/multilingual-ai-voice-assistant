import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Free Tamil Text-to-Speech using browser's speechSynthesis API
 * Works without any installation or API keys
 */
export const useFreeTamilTTS = (language = 'en') => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const synthRef = useRef(window.speechSynthesis);

  const languageMap = {
    en: 'en-US',
    hi: 'hi-IN',
    ta: 'ta-IN',
  };

  // Load available voices with multiple attempts
  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 10;

    const loadVoices = () => {
      const voices = synthRef.current.getVoices();
      
      if (voices.length > 0) {
        setAvailableVoices(voices);
        setVoicesLoaded(true);
        console.log('✅ Voices loaded:', voices.length);
        console.log('Tamil voices:', voices.filter(v => v.lang.includes('ta')).map(v => v.name));
        return true;
      }
      return false;
    };

    // Try loading immediately
    if (loadVoices()) return;

    // Set up voice change listener
    const handleVoicesChanged = () => {
      if (loadVoices()) {
        synthRef.current.onvoiceschanged = null;
      }
    };

    synthRef.current.onvoiceschanged = handleVoicesChanged;

    // Retry loading voices every 100ms for up to 1 second
    const retryInterval = setInterval(() => {
      attempts++;
      if (loadVoices() || attempts >= maxAttempts) {
        clearInterval(retryInterval);
      }
    }, 100);

    return () => {
      clearInterval(retryInterval);
      synthRef.current.onvoiceschanged = null;
    };
  }, []);

  const speak = useCallback((text) => {
    if (!text) return;

    // Cancel any ongoing speech
    synthRef.current.cancel();

    // Small delay to ensure cancel completes
    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);
      const langCode = languageMap[language] || 'en-US';
      utterance.lang = langCode;
      
      // IMPORTANT: Get fresh voices list directly from browser
      const voices = synthRef.current.getVoices();
      console.log('🔍 Total voices available:', voices.length);
      console.log('🔍 Tamil voices:', voices.filter(v => v.lang.includes('ta')).length);
      
      // For Tamil, find the best voice
      if (language === 'ta') {
        // Try Tamil voices first
        let tamilVoice = voices.find(v => v.name.includes('Pallavi') && v.lang === 'ta-IN') ||
                        voices.find(v => v.lang === 'ta-IN') ||
                        voices.find(v => v.lang.startsWith('ta'));
        
        // Fallback to Hindi voice (works well for Tamil text)
        if (!tamilVoice) {
          console.log('⚠️ No Tamil voice, trying Hindi as fallback');
          tamilVoice = voices.find(v => v.lang === 'hi-IN') ||
                      voices.find(v => v.lang.startsWith('hi')) ||
                      voices.find(v => v.lang === 'en-IN');
        }
        
        if (tamilVoice) {
          utterance.voice = tamilVoice;
          console.log('🔊 Using voice:', tamilVoice.name, tamilVoice.lang);
        } else {
          console.warn('⚠️ No Tamil/Hindi voice found in', voices.length, 'voices');
          console.log('Available languages:', [...new Set(voices.map(v => v.lang))]);
        }
      } else if (language === 'hi') {
        const hindiVoice = voices.find(v => v.lang === 'hi-IN') ||
                          voices.find(v => v.lang.startsWith('hi'));
        if (hindiVoice) {
          utterance.voice = hindiVoice;
          console.log('🔊 Using Hindi voice:', hindiVoice.name);
        }
      } else {
        const englishVoice = voices.find(v => v.lang === 'en-US') ||
                            voices.find(v => v.lang.startsWith('en'));
        if (englishVoice) {
          utterance.voice = englishVoice;
        }
      }
      
      utterance.rate = 0.85; // Slower for better clarity
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        console.log('🔊 TTS started:', text.substring(0, 50));
        setIsSpeaking(true);
      };
      
      utterance.onend = () => {
        console.log('✅ TTS ended');
        setIsSpeaking(false);
      };
      
      utterance.onerror = (event) => {
        console.error('❌ TTS error:', event.error);
        setIsSpeaking(false);
      };

      try {
        synthRef.current.speak(utterance);
      } catch (error) {
        console.error('Error speaking:', error);
        setIsSpeaking(false);
      }
    }, 50);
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
    voicesLoaded,
  };
};
