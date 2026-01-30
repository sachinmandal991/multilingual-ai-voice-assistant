import natural from 'natural';
import compromise from 'compromise';
import logger from '../../utils/logger.js';

const { BayesClassifier, WordTokenizer } = natural;
const tokenizer = new WordTokenizer();

class IntentClassifier {
  constructor() {
    this.classifier = new BayesClassifier();
    this.trainClassifier();
  }

  trainClassifier() {
    // Navigation intents
    const navigationPhrases = [
      'where is', 'how to reach', 'location of', 'find', 'navigate to',
      'take me to', 'directions to', 'way to', 'path to', 'route to',
      'कहाँ है', 'कैसे पहुंचे', 'रास्ता', 'எங்கே', 'எப்படி செல்வது'
    ];
    navigationPhrases.forEach(phrase => this.classifier.addDocument(phrase, 'navigation'));

    // Hours/Timing intents
    const timingPhrases = [
      'what time', 'when open', 'when close', 'hours', 'timing', 'schedule',
      'कब खुलता', 'समय', 'எப்போது திறக்கும்', 'நேரம்'
    ];
    timingPhrases.forEach(phrase => this.classifier.addDocument(phrase, 'hours'));

    // Information intents
    const infoPhrases = [
      'tell me about', 'what is', 'information', 'details', 'describe',
      'के बारे में बताओ', 'பற்றி சொல்லுங்கள்'
    ];
    infoPhrases.forEach(phrase => this.classifier.addDocument(phrase, 'info'));

    // Announcement intents
    const announcementPhrases = [
      'announcements', 'news', 'updates', 'latest', 'whats new',
      'घोषणाएं', 'அறிவிப்புகள்'
    ];
    announcementPhrases.forEach(phrase => this.classifier.addDocument(phrase, 'announcements'));

    // Emergency intents
    const emergencyPhrases = [
      'emergency', 'help', 'urgent', 'security', 'medical',
      'आपातकाल', 'मदद', 'அவசரம்', 'உதவி'
    ];
    emergencyPhrases.forEach(phrase => this.classifier.addDocument(phrase, 'emergency'));

    this.classifier.train();
    logger.info('Intent classifier trained successfully');
  }

  classify(text) {
    const intent = this.classifier.classify(text.toLowerCase());
    const confidence = this.classifier.getClassifications(text.toLowerCase())[0].value;
    
    return {
      intent,
      confidence,
      timestamp: new Date()
    };
  }

  extractEntities(text) {
    try {
      const doc = compromise(text);
      
      return {
        places: doc.places().out('array'),
        dates: doc.dates ? doc.dates().out('array') : [],
        times: doc.times ? doc.times().out('array') : [],
        nouns: doc.nouns().out('array'),
        verbs: doc.verbs().out('array')
      };
    } catch (error) {
      logger.warn('Entity extraction error', { error: error.message });
      return {
        places: [],
        dates: [],
        times: [],
        nouns: [],
        verbs: []
      };
    }
  }

  analyze(query) {
    try {
      if (!query || typeof query !== 'string') {
        throw new Error('Invalid query input');
      }
      
      const tokens = tokenizer.tokenize(query.toLowerCase()) || [];
      const intentResult = this.classify(query);
      const entities = this.extractEntities(query);
      
      logger.info('NLP Analysis', { query, intent: intentResult.intent });
      
      return {
        tokens,
        ...intentResult,
        entities
      };
    } catch (error) {
      logger.error('NLP Analysis error', { error: error.message, query });
      throw error;
    }
  }
}

export default new IntentClassifier();
