import logger from '../../utils/logger.js';

class RAGEngine {
  constructor() {
    this.knowledgeBase = this.initializeKnowledgeBase();
  }

  initializeKnowledgeBase() {
    return {
      // Multilingual keyword mappings
      locationKeywords: {
        library: ['library', 'libraries', 'पुस्तकालय', 'लाइब्रेरी', 'நூலகம்', 'நூலகத்தை'],
        canteen: ['canteen', 'cafeteria', 'mess', 'कैंटीन', 'भोजनालय', 'கேன்டீன்', 'உணவகம்'],
        auditorium: ['auditorium', 'hall', 'ऑडिटोरियम', 'सभागार', 'ஆடிட்டோரியம்', 'மண்டபம்'],
        office: ['office', 'admin', 'कार्यालय', 'ऑफिस', 'அலுவலகம்', 'நிர்வாகம்'],
        'computer lab': ['computer lab', 'lab', 'कंप्यूटर लैब', 'प्रयोगशाला', 'கணினி ஆய்வகம்', 'ஆய்வகம்']
      },
      locations: {
        library: {
          name: 'KPR Central Library',
          description: 'Main academic library with 50,000+ books, study rooms, and digital resources',
          hours: '8 AM - 10 PM (Mon-Sat), 9 AM - 6 PM (Sun)',
          facilities: ['Study Rooms', 'Computer Lab', 'Digital Archive', 'Reading Hall'],
          coordinates: { x: 100, y: 100, lat: 11.075858, lng: 77.1420416 }
        },
        canteen: {
          name: 'Student Canteen',
          description: 'Multi-cuisine dining facility serving breakfast, lunch, and dinner',
          hours: '7 AM - 9 PM (Daily)',
          facilities: ['Vegetarian Section', 'Non-Veg Counter', 'Juice Bar', 'Bakery'],
          coordinates: { x: 200, y: 150, lat: 12.9720, lng: 77.5950 }
        },
        auditorium: {
          name: 'Main Auditorium',
          description: 'State-of-the-art auditorium with 500 seating capacity',
          hours: '9 AM - 6 PM (Event-based)',
          facilities: ['AC Hall', 'Audio System', 'Projector', 'Stage'],
          coordinates: { x: 300, y: 200, lat: 12.9725, lng: 77.5955 }
        },
        office: {
          name: 'Administrative Office',
          description: 'Main administrative office for student services',
          hours: '9 AM - 5 PM (Mon-Fri)',
          facilities: ['Admissions', 'Accounts', 'Registrar', 'Student Services'],
          coordinates: { x: 400, y: 250, lat: 12.9730, lng: 77.5960 }
        },
        'computer lab': {
          name: 'Computer Science Lab',
          description: 'Advanced computing lab with 100+ workstations',
          hours: '8 AM - 8 PM (Mon-Sat)',
          facilities: ['High-end PCs', 'Software Lab', 'Server Room'],
          coordinates: { x: 150, y: 200, lat: 12.9718, lng: 77.5948 }
        }
      },
      departments: {
        'computer science': 'Department of Computer Science & Engineering - Block A, 3rd Floor',
        'mechanical': 'Department of Mechanical Engineering - Block B, 2nd Floor',
        'electrical': 'Department of Electrical Engineering - Block C, 1st Floor',
        'civil': 'Department of Civil Engineering - Block D, Ground Floor'
      },
      faqs: {
        'wifi password': 'Connect to "Campus-WiFi" and use your student ID for authentication',
        'parking': 'Student parking available in Lot A (two-wheelers) and Lot B (four-wheelers)',
        'hostel': 'Hostel office hours: 9 AM - 6 PM. Contact: hostel@campus.edu'
      }
    };
  }

  retrieve(query, intent, entities) {
    const results = [];
    const queryLower = query.toLowerCase();

    // Location retrieval with multilingual keyword matching
    Object.entries(this.knowledgeBase.locations).forEach(([key, location]) => {
      const keywords = this.knowledgeBase.locationKeywords[key] || [key];
      
      // Check if query contains any keyword in any language
      const matchesKeyword = keywords.some(keyword => queryLower.includes(keyword.toLowerCase()));
      const matchesEntity = entities.places.some(p => 
        keywords.some(keyword => p.toLowerCase().includes(keyword.toLowerCase()))
      );
      
      if (matchesKeyword || matchesEntity) {
        results.push({
          type: 'location',
          data: location,
          key: key, // Add key for location identification
          relevance: 0.9
        });
      }
    });

    // Department retrieval
    Object.entries(this.knowledgeBase.departments).forEach(([key, info]) => {
      if (queryLower.includes(key)) {
        results.push({
          type: 'department',
          data: { name: key, info },
          relevance: 0.8
        });
      }
    });

    // FAQ retrieval
    Object.entries(this.knowledgeBase.faqs).forEach(([key, answer]) => {
      if (queryLower.includes(key)) {
        results.push({
          type: 'faq',
          data: { question: key, answer },
          relevance: 0.85
        });
      }
    });

    logger.info('RAG retrieval', { query, resultsCount: results.length });
    return results.sort((a, b) => b.relevance - a.relevance);
  }

  generateResponse(query, intent, entities, language = 'en') {
    const retrievedContext = this.retrieve(query, intent, entities);
    
    if (retrievedContext.length === 0) {
      return this.getDefaultResponse(intent, language);
    }

    const primaryContext = retrievedContext[0];
    
    switch (primaryContext.type) {
      case 'location':
        return this.generateLocationResponse(primaryContext.data, intent, language, primaryContext.key);
      case 'department':
        return this.generateDepartmentResponse(primaryContext.data, language);
      case 'faq':
        return primaryContext.data.answer;
      default:
        return this.getDefaultResponse(intent, language);
    }
  }

  generateLocationResponse(location, intent, language, locationKey) {
    // Convert hours to Tamil if needed
    const hours = language === 'ta' ? this.convertHoursToTamil(location.hours) : location.hours;
    
    const responses = {
      en: {
        navigation: `${location.name} is located on campus. ${location.description}. I'll highlight it on the map for you.`,
        hours: `${location.name} is open ${location.hours}.`,
        info: `${location.name}: ${location.description}. Facilities include: ${location.facilities.join(', ')}.`
      },
      hi: {
        navigation: `${location.name} कैंपस में स्थित है। ${location.description}। मैं इसे मानचित्र पर दिखाऊंगा।`,
        hours: `${location.name} ${location.hours} को खुला रहता है।`,
        info: `${location.name}: ${location.description}। सुविधाएं: ${location.facilities.join(', ')}।`
      },
      ta: {
        navigation: `${location.name} வளாகத்தில் உள்ளது। ${location.description}. நான் வரைபடத்தில் காட்டுகிறேன்.`,
        hours: `${location.name} ${hours} திறந்திருக்கும்.`,
        info: `${location.name}: ${location.description}. வசதிகள்: ${location.facilities.join(', ')}.`
      }
    };

    return responses[language]?.[intent] || responses.en.navigation;
  }

  convertHoursToTamil(hours) {
    return hours
      .replace(/8 AM/g, 'காலை 8 மணி')
      .replace(/9 AM/g, 'காலை 9 மணி')
      .replace(/7 AM/g, 'காலை 7 மணி')
      .replace(/10 PM/g, 'இரவு 10 மணி')
      .replace(/9 PM/g, 'இரவு 9 மணி')
      .replace(/8 PM/g, 'இரவு 8 மணி')
      .replace(/6 PM/g, 'மாலை 6 மணி')
      .replace(/5 PM/g, 'மாலை 5 மணி')
      .replace(/Mon-Sat/g, 'திங்கள் முதல் சனி வரை')
      .replace(/Mon-Fri/g, 'திங்கள் முதல் வெள்ளி வரை')
      .replace(/Sun/g, 'ஞாயிறு')
      .replace(/Daily/g, 'தினமும்')
      .replace(/Event-based/g, 'நிகழ்வு அடிப்படையில்');
  }

  generateDepartmentResponse(dept, language) {
    const responses = {
      en: `${dept.name} department: ${dept.info}`,
      hi: `${dept.name} विभाग: ${dept.info}`,
      ta: `${dept.name} துறை: ${dept.info}`
    };
    return responses[language] || responses.en;
  }

  getDefaultResponse(intent, language) {
    const defaults = {
      en: {
        navigation: "I can help you find locations on campus. Try asking 'Where is the library?'",
        hours: "I can tell you operating hours. Try asking 'When does the canteen open?'",
        info: "I can provide information about campus facilities. What would you like to know?",
        announcements: "Checking latest announcements for you...",
        emergency: "For emergencies, contact campus security at +91-XXX-XXXX or dial 100."
      },
      hi: {
        navigation: "मैं आपको कैंपस में स्थान खोजने में मदद कर सकता हूं।",
        hours: "मैं आपको समय बता सकता हूं।",
        info: "मैं कैंपस सुविधाओं के बारे में जानकारी दे सकता हूं।",
        announcements: "नवीनतम घोषणाएं जांच रहा हूं...",
        emergency: "आपातकाल के लिए, कैंपस सुरक्षा से संपर्क करें।"
      },
      ta: {
        navigation: "நான் வளாகத்தில் இடங்களைக் கண்டுபிடிக்க உதவ முடியும்.",
        hours: "நான் நேரத்தைச் சொல்ல முடியும்.",
        info: "வளாக வசதிகள் பற்றி தகவல் தர முடியும்.",
        announcements: "சமீபத்திய அறிவிப்புகளைச் சரிபார்க்கிறேன்...",
        emergency: "அவசரநிலைக்கு, வளாக பாதுகாப்பைத் தொடர்பு கொள்ளுங்கள்."
      }
    };

    return defaults[language]?.[intent] || defaults.en[intent] || "I'm here to help you navigate the campus.";
  }
}

export default new RAGEngine();
