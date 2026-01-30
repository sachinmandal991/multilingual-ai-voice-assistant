import logger from '../utils/logger.js';

class OpenRouterService {
  constructor() {
    this.baseUrl = 'https://openrouter.ai/api/v1/chat/completions';
    this.model = 'google/gemini-2.0-flash-001';
  }

  async generateResponse(query, intent, entities, language = 'en', context = {}) {
    const apiKey = process.env.OPENROUTER_API_KEY;
    
    if (!apiKey || apiKey === 'your-openrouter-api-key-here') {
      logger.warn('OpenRouter API key not configured');
      return null;
    }

    try {
      const systemPrompt = this.buildSystemPrompt(language);
      const userPrompt = this.buildUserPrompt(query, intent, entities, context);

      logger.info('Fetching from OpenRouter', { model: this.model });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5000',
          'X-Title': 'Campus AI Assistant'
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 300
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        logger.error('OpenRouter API error', { status: response.status, error: errorText });
        return null;
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content || null;

      logger.info('OpenRouter response generated', { query, intent });
      return aiResponse;

    } catch (error) {
      if (error.name === 'AbortError') {
        logger.error('OpenRouter API timeout', { error: 'Request timed out after 10s' });
      } else {
        logger.error('OpenRouter API error', { error: error.message, stack: error.stack });
      }
      return null;
    }
  }

  buildSystemPrompt(language) {
    const prompts = {
      en: `You are a helpful campus AI assistant. Provide concise, friendly responses about campus locations, timings, facilities, and information. Keep responses under 100 words.`,
      hi: `आप एक सहायक कैंपस AI सहायक हैं। कैंपस स्थानों, समय, सुविधाओं के बारे में संक्षिप्त, मित्रवत उत्तर दें।`,
      ta: `நீங்கள் ஒரு உதவிகரமான வளாக AI உதவியாளர். வளாக இடங்கள், நேரங்கள், வசதிகள் பற்றி சுருக்கமான பதில்களை வழங்கவும்.`
    };
    return prompts[language] || prompts.en;
  }

  buildUserPrompt(query, intent, entities, context) {
    let prompt = `User query: "${query}"\nIntent: ${intent}\n`;
    
    if (context.userLocation) {
      prompt += `\nUser's current location: Lat ${context.userLocation.lat}, Lng ${context.userLocation.lng}\n`;
    }
    
    if (context.distanceInfo) {
      prompt += `\nACTUAL DISTANCE DATA (use this exact information):\n`;
      prompt += `Distance: ${context.distanceInfo.distance}\n`;
      if (context.distanceInfo.isRoadDistance) {
        prompt += `This is the actual ROAD distance with travel time.\n`;
      }
      prompt += `From: ${context.distanceInfo.from}\n`;
      prompt += `To: ${context.distanceInfo.to}\n`;
      prompt += `IMPORTANT: Use the exact distance "${context.distanceInfo.distance}" in your response. Do not modify or estimate.\n`;
    }
    
    if (context.knowledgeBase) {
      prompt += `\nRelevant campus information:\n${JSON.stringify(context.knowledgeBase, null, 2)}\n`;
    }
    
    prompt += `\nProvide a helpful, accurate response. If distance data is provided above, use those exact numbers.`;
    return prompt;
  }
}

export default new OpenRouterService();
