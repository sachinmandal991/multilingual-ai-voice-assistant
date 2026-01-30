import intentClassifier from './nlp/intentClassifier.js';
import ragEngine from './rag/ragEngine.js';
import openrouterService from './openrouterService.js';
import geocodingService from './geocodingService.js';
import logger from '../utils/logger.js';

class AIOrchestrator {
  async processQuery(query, language = 'en', sessionContext = {}) {
    try {
      logger.info('Processing query', { query, language });

      // Step 1: NLP Analysis
      const nlpResult = intentClassifier.analyze(query);

      // Step 2: Check if query is about distance/directions between places
      const distanceInfo = await this.extractDistanceQuery(query);

      // Step 3: RAG Retrieval
      const retrievedContext = ragEngine.retrieve(query, nlpResult.intent, nlpResult.entities);
      
      // Step 3: Generate response (try OpenRouter, fallback to RAG)
      let response;
      const hasApiKey = process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY !== 'your-openrouter-api-key-here';
      
      logger.info('OpenRouter check', { hasApiKey, keyLength: process.env.OPENROUTER_API_KEY?.length });
      
      if (hasApiKey) {
        try {
          logger.info('Calling OpenRouter API...');
          const aiResponse = await openrouterService.generateResponse(
            query,
            nlpResult.intent,
            nlpResult.entities,
            language,
            { 
              knowledgeBase: retrievedContext[0]?.data,
              userLocation: sessionContext.userLocation,
              distanceInfo
            }
          );
          if (aiResponse) {
            response = aiResponse;
            logger.info('OpenRouter response received');
          } else {
            logger.warn('OpenRouter returned null, using RAG fallback');
          }
        } catch (aiError) {
          logger.warn('OpenRouter failed, using RAG fallback', { error: aiError.message });
        }
      } else {
        logger.info('OpenRouter API key not configured, using RAG');
      }
      
      // Fallback to RAG if OpenRouter didn't return a response
      if (!response) {
        response = ragEngine.generateResponse(
          query,
          nlpResult.intent,
          nlpResult.entities,
          language
        );
      }

      // Step 4: Extract location for map highlighting
      const location = this.extractLocation(query, nlpResult.entities);

      // Step 5: Build response
      const result = {
        response,
        intent: nlpResult.intent,
        confidence: nlpResult.confidence,
        location,
        entities: nlpResult.entities,
        language,
        timestamp: new Date()
      };

      logger.info('Query processed successfully', { intent: result.intent, location });
      return result;

    } catch (error) {
      logger.error('Error processing query', { error: error.message, stack: error.stack });
      throw error;
    }
  }

  extractLocation(query, entities) {
    const queryLower = query.toLowerCase();
    
    // Multilingual location keywords
    const locationMap = {
      library: ['library', 'libraries', 'पुस्तकालय', 'लाइब्रेरी', 'நூலகம்', 'நூலகத்தை'],
      canteen: ['canteen', 'cafeteria', 'mess', 'कैंटीन', 'भोजनालय', 'கேன்டீன்', 'உணவகம்'],
      auditorium: ['auditorium', 'hall', 'ऑडिटोरियम', 'सभागार', 'ஆடிட்டோரியம்', 'மண்டபம்'],
      office: ['office', 'admin', 'कार्यालय', 'ऑफिस', 'அலுவலகம்', 'நிர்வாகம்'],
      'computer lab': ['computer lab', 'lab', 'कंप्यूटर लैब', 'प्रयोगशाला', 'கணினி ஆய்வகம்', 'ஆய்வகம்']
    };
    
    // Check for multilingual keywords
    for (const [location, keywords] of Object.entries(locationMap)) {
      if (keywords.some(keyword => queryLower.includes(keyword.toLowerCase()))) {
        return location;
      }
    }

    if (entities.places.length > 0) {
      const place = entities.places[0].toLowerCase();
      // Try to match entity to location
      for (const [location, keywords] of Object.entries(locationMap)) {
        if (keywords.some(keyword => place.includes(keyword.toLowerCase()))) {
          return location;
        }
      }
      return place;
    }

    return null;
  }

  async extractDistanceQuery(query) {
    const queryLower = query.toLowerCase();
    const distanceKeywords = ['how far', 'distance', 'how much far', 'km from', 'away from'];
    
    const hasDistanceKeyword = distanceKeywords.some(keyword => queryLower.includes(keyword));
    if (!hasDistanceKeyword) return null;

    // Extract place names using 'from' and 'to' patterns
    const fromMatch = queryLower.match(/(?:from|is)\s+([\w\s]+?)\s+(?:from|to)/i);
    const toMatch = queryLower.match(/(?:from|to)\s+([\w\s]+?)(?:\s*$|\?)/i);

    if (fromMatch && toMatch) {
      const place1 = fromMatch[1].trim();
      const place2 = toMatch[1].trim();
      
      logger.info('Extracting distance', { place1, place2 });
      
      const distanceData = await geocodingService.getDistanceBetweenPlaces(place1, place2);
      return distanceData;
    }

    return null;
  }

  async getContextualSuggestions(intent, language = 'en') {
    const suggestions = {
      en: {
        navigation: ['Where is the library?', 'How to reach canteen?', 'Find computer lab'],
        hours: ['Library timings?', 'When does canteen open?', 'Office hours?'],
        info: ['Tell me about auditorium', 'Library facilities', 'Canteen menu'],
        announcements: ['Latest news', 'Campus updates', 'Today\'s events']
      },
      hi: {
        navigation: ['पुस्तकालय कहाँ है?', 'कैंटीन कैसे पहुंचे?'],
        hours: ['पुस्तकालय का समय?', 'कैंटीन कब खुलता है?'],
        info: ['ऑडिटोरियम के बारे में बताओ'],
        announcements: ['नवीनतम समाचार', 'कैंपस अपडेट']
      },
      ta: {
        navigation: ['நூலகம் எங்கே?', 'கேன்டீனுக்கு எப்படி செல்வது?'],
        hours: ['நூலக நேரம்?', 'கேன்டீன் எப்போது திறக்கும்?'],
        info: ['ஆடிட்டோரியம் பற்றி சொல்லுங்கள்'],
        announcements: ['சமீபத்திய செய்திகள்']
      }
    };

    return suggestions[language]?.[intent] || suggestions.en[intent] || [];
  }
}

export default new AIOrchestrator();
