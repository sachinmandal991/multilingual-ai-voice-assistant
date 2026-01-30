import natural from 'natural';
import compromise from 'compromise';

const tokenizer = new natural.WordTokenizer();
const TfIdf = natural.TfIdf;

const intents = {
  navigation: ['where', 'location', 'find', 'go', 'direction', 'way', 'reach'],
  hours: ['open', 'close', 'timing', 'hours', 'time', 'when'],
  info: ['what', 'tell', 'about', 'information', 'know'],
  help: ['help', 'assist', 'support']
};

const locations = {
  library: ['library', 'libraries', 'book', 'books', 'study'],
  canteen: ['canteen', 'cafeteria', 'food', 'eat', 'dining', 'mess'],
  auditorium: ['auditorium', 'hall', 'theater', 'stage', 'event'],
  office: ['office', 'admin', 'administration', 'department']
};

export const analyzeQuery = (query) => {
  const lowerQuery = query.toLowerCase();
  const tokens = tokenizer.tokenize(lowerQuery);
  
  let intent = 'general';
  let location = null;
  
  // Intent detection
  for (const [intentType, keywords] of Object.entries(intents)) {
    if (keywords.some(kw => lowerQuery.includes(kw))) {
      intent = intentType;
      break;
    }
  }
  
  // Location extraction
  for (const [loc, aliases] of Object.entries(locations)) {
    if (aliases.some(alias => lowerQuery.includes(alias))) {
      location = loc;
      break;
    }
  }
  
  // Use compromise for better NLP
  const doc = compromise(query);
  const places = doc.places().out('array');
  if (places.length > 0 && !location) {
    location = places[0].toLowerCase();
  }
  
  return { intent, location, tokens };
};

export const generateResponse = (intent, location, language) => {
  const responses = {
    en: {
      navigation: location 
        ? `The ${location} is located on campus. I'll highlight it on the map for you.`
        : "Which location would you like to find?",
      hours: location
        ? `The ${location} is open from 9 AM to 5 PM on weekdays.`
        : "Which facility's hours would you like to know?",
      info: location
        ? `The ${location} is an important facility on our campus.`
        : "What would you like to know about?",
      general: "I'm here to help you navigate the campus. Ask me about locations, timings, or general information."
    },
    hi: {
      navigation: location
        ? `${location} कैंपस में स्थित है। मैं इसे मानचित्र पर हाइलाइट करूंगा।`
        : "आप कौन सा स्थान खोजना चाहते हैं?",
      hours: location
        ? `${location} सप्ताह के दिनों में सुबह 9 बजे से शाम 5 बजे तक खुला रहता है।`
        : "आप किस सुविधा का समय जानना चाहते हैं?",
      info: location
        ? `${location} हमारे कैंपस की एक महत्वपूर्ण सुविधा है।`
        : "आप क्या जानना चाहते हैं?",
      general: "मैं आपको कैंपस में नेविगेट करने में मदद करने के लिए यहां हूं।"
    },
    ta: {
      navigation: location
        ? `${location} வளாகத்தில் அமைந்துள்ளது. நான் அதை வரைபடத்தில் காட்டுகிறேன்.`
        : "நீங்கள் எந்த இடத்தைக் கண்டுபிடிக்க விரும்புகிறீர்கள்?",
      hours: location
        ? `${location} வாரநாட்களில் காலை 9 மணி முதல் மாலை 5 மணி வரை திறந்திருக்கும்.`
        : "எந்த வசதியின் நேரத்தை அறிய விரும்புகிறீர்கள்?",
      info: location
        ? `${location} எங்கள் வளாகத்தின் முக்கியமான வசதி.`
        : "நீங்கள் என்ன தெரிந்து கொள்ள விரும்புகிறீர்கள்?",
      general: "வளாகத்தில் வழிசெலுத்த உங்களுக்கு உதவ நான் இங்கே இருக்கிறேன்."
    }
  };
  
  return responses[language]?.[intent] || responses[language]?.general || responses.en.general;
};
