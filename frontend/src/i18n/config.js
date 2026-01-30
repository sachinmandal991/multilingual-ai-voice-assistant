import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      title: "🎓 Campus AI Assistant",
      chooseLanguage: "Choose Language:",
      speak: "🎤 Speak",
      send: "💬 Send",
      typePlaceholder: "Type your query...",
      defaultMessage: "Say or type something...",
      campusMap: "Campus Map (Highlights will appear here)",
      announcements: "📢 Latest Announcements",
      noAnnouncements: "No announcements yet."
    }
  },
  hi: {
    translation: {
      title: "🎓 कैंपस एआई सहायक",
      chooseLanguage: "भाषा चुनें:",
      speak: "🎤 बोलें",
      send: "💬 भेजें",
      typePlaceholder: "अपना प्रश्न टाइप करें...",
      defaultMessage: "कुछ बोलें या टाइप करें...",
      campusMap: "कैंपस मानचित्र",
      announcements: "📢 नवीनतम घोषणाएं",
      noAnnouncements: "अभी तक कोई घोषणा नहीं।"
    }
  },
  ta: {
    translation: {
      title: "🎓 வளாக AI உதவியாளர்",
      chooseLanguage: "மொழியைத் தேர்ந்தெடுக்கவும்:",
      speak: "🎤 பேசுங்கள்",
      send: "💬 அனுப்பு",
      typePlaceholder: "உங்கள் கேள்வியை தட்டச்சு செய்யவும்...",
      defaultMessage: "ஏதாவது சொல்லுங்கள் அல்லது தட்டச்சு செய்யுங்கள்...",
      campusMap: "வளாக வரைபடம்",
      announcements: "📢 சமீபத்திய அறிவிப்புகள்",
      noAnnouncements: "இன்னும் அறிவிப்புகள் இல்லை."
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
