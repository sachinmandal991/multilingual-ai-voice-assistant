# 🎓 Campus AI Assistant - Production-Grade System

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                             │
│  React + TypeScript + Tailwind + Framer Motion              │
│  • Voice Interface  • Chat UI  • Map  • Announcements       │
└──────────────────┬──────────────────────────────────────────┘
                   │ REST API / WebSocket
┌──────────────────▼──────────────────────────────────────────┐
│                   API GATEWAY LAYER                          │
│  Express + JWT Auth + Rate Limiting + Helmet                │
│  • /api/chat  • /api/announcements  • /ws/announcements    │
└──────────────────┬──────────────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────────────┐
│                  AI SERVICE LAYER                            │
│  • Intent Classifier (Bayes + Natural.js)                   │
│  • Entity Extractor (Compromise.js)                         │
│  • RAG Engine (Retrieval-Augmented Generation)              │
│  • Context Manager                                           │
└──────────────────┬──────────────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────────────┐
│                   DATA LAYER                                 │
│  MongoDB (Queries, Announcements, Locations)                │
│  Redis (Sessions, Cache) - Optional                         │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Features

### AI & NLP
- **Intent Classification**: Navigation, Hours, Info, Announcements, Emergency
- **Entity Extraction**: Locations, Dates, Times, Nouns, Verbs
- **Multilingual NLP**: English, Hindi, Tamil
- **RAG System**: Context-aware responses with knowledge base
- **Confidence Scoring**: ML-based confidence metrics

### Voice Capabilities
- **Speech-to-Text**: Multi-language voice input
- **Text-to-Speech**: Natural voice responses
- **Real-time Processing**: Instant voice recognition

### Real-time Features
- **WebSocket**: Live announcement broadcasting
- **Emergency Alerts**: Priority-based notifications
- **Browser Notifications**: Desktop alerts for emergencies

### Security
- **JWT Authentication**: Secure API access
- **Rate Limiting**: DDoS protection
- **Input Validation**: Joi schema validation
- **Helmet.js**: Security headers
- **CORS**: Configurable origin control

### UI/UX
- **Modern Design**: Glassmorphism, animations, micro-interactions
- **Dark Mode**: Full theme support
- **Responsive**: Mobile-first design
- **Accessibility**: ARIA labels, keyboard navigation
- **Framer Motion**: Smooth animations

## 📁 Project Structure

```
MultiLing/
├── backend/
│   ├── ai-services/
│   │   ├── nlp/
│   │   │   └── intentClassifier.js    # Bayes classifier
│   │   ├── rag/
│   │   │   └── ragEngine.js           # RAG system
│   │   └── aiOrchestrator.js          # AI coordinator
│   ├── config/
│   │   └── database.js                # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js                    # JWT middleware
│   │   └── validation.js              # Joi validation
│   ├── models/
│   │   ├── Query.js
│   │   ├── Announcement.js
│   │   └── Location.js
│   ├── routes/
│   │   └── api.js                     # REST endpoints
│   ├── src/
│   │   └── server.js                  # Express server
│   ├── utils/
│   │   └── logger.js                  # Winston logger
│   ├── websocket/
│   │   └── announcementWS.js          # WebSocket server
│   ├── .env
│   ├── package.json
│   └── seed.js
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── chat/
    │   │   │   ├── ChatMessages.jsx
    │   │   │   └── VoiceAssistant.jsx
    │   │   ├── map/
    │   │   │   └── CampusMap.jsx
    │   │   └── announcements/
    │   │       └── AnnouncementsPanel.jsx
    │   ├── hooks/
    │   │   ├── useVoiceRecognition.js
    │   │   └── useTextToSpeech.js
    │   ├── i18n/
    │   │   └── config.js
    │   ├── services/
    │   │   └── api.js                 # Axios + WebSocket
    │   ├── store/
    │   │   └── appStore.js            # Zustand store
    │   ├── App.jsx
    │   ├── index.js
    │   └── index.css
    ├── package.json
    ├── tailwind.config.js
    └── postcss.config.js
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 16+
- MongoDB 5+
- Modern browser with Web Speech API support

### Backend Setup

```bash
cd backend
npm install

# Configure .env file
# Start MongoDB
mongod

# Seed database
npm run seed

# Start server
npm start
```

Server runs on: `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install

# Start React app
npm start
```

App runs on: `http://localhost:3000`

## 🔌 API Endpoints

### Chat
- `POST /api/chat` - Process user query with AI
- `GET /api/suggestions` - Get contextual suggestions

### Announcements
- `GET /api/announcements` - Fetch announcements
- `POST /api/announcements` - Create (Admin only)
- `PATCH /api/announcements/:id` - Update (Admin only)
- `DELETE /api/announcements/:id` - Delete (Admin only)

### Locations
- `GET /api/locations` - Get all locations
- `GET /api/locations/:name` - Get specific location

### Analytics
- `GET /api/analytics` - Get usage analytics (Admin only)

### WebSocket
- `ws://localhost:5000/ws/announcements` - Real-time announcements

## 🧠 AI/NLP Pipeline

### 1. Intent Classification
```javascript
Query → Tokenization → Bayes Classifier → Intent (confidence score)
```

### 2. Entity Extraction
```javascript
Query → Compromise.js → Extract (places, dates, times, nouns)
```

### 3. RAG Retrieval
```javascript
Intent + Entities → Knowledge Base Search → Relevant Context
```

### 4. Response Generation
```javascript
Context + Language → Template Engine → Multilingual Response
```

## 🎨 UI Components

### VoiceAssistant
- Floating mic button with pulse animation
- Real-time voice recognition
- Text input with send button
- Loading states

### ChatMessages
- Animated message bubbles
- User/Assistant avatars
- Timestamp display
- Location tags

### CampusMap
- Interactive SVG map
- Animated location markers
- Hover tooltips
- Pulse effect for highlighted locations

### AnnouncementsPanel
- Priority-based styling
- Real-time WebSocket updates
- Browser notifications
- Smooth animations

## 🔐 Security Features

1. **Authentication**: JWT-based with role-based access
2. **Rate Limiting**: 30 requests/minute per IP
3. **Input Validation**: Joi schemas for all inputs
4. **Security Headers**: Helmet.js configuration
5. **CORS**: Whitelist-based origin control
6. **Error Handling**: Global error middleware
7. **Logging**: Winston for audit trails

## 📊 Database Schemas

### Query
```javascript
{
  query: String,
  language: String,
  response: String,
  intent: String,
  location: String,
  confidence: Number,
  userId: ObjectId,
  sessionId: String,
  timestamp: Date
}
```

### Announcement
```javascript
{
  message: String,
  language: String,
  priority: Enum['low', 'medium', 'high', 'emergency'],
  active: Boolean,
  createdBy: ObjectId,
  createdAt: Date,
  expiresAt: Date
}
```

### Location
```javascript
{
  name: String,
  aliases: [String],
  coordinates: { x: Number, y: Number },
  description: String,
  category: String,
  openHours: String
}
```

## 🚀 Deployment

### Docker (Recommended)
```bash
# Build images
docker-compose build

# Start services
docker-compose up -d
```

### Manual Deployment
1. Set `NODE_ENV=production`
2. Configure production MongoDB URI
3. Set secure JWT_SECRET
4. Enable HTTPS
5. Configure reverse proxy (Nginx)
6. Set up PM2 for process management

## 📈 Performance Optimizations

- **Caching**: Redis for frequent queries
- **Connection Pooling**: MongoDB connection reuse
- **Lazy Loading**: React code splitting
- **Debouncing**: Input debouncing for API calls
- **Memoization**: React.memo for expensive components

## 🧪 Testing Queries

### English
- "Where is the library?"
- "What time does the canteen open?"
- "Tell me about the auditorium"
- "Latest announcements"

### Hindi
- "पुस्तकालय कहाँ है?"
- "कैंटीन कब खुलता है?"

### Tamil
- "நூலகம் எங்கே?"
- "கேன்டீன் எப்போது திறக்கும்?"

## 🔮 Future Enhancements

1. **Advanced AI**
   - OpenAI GPT integration
   - Vector database (Pinecone/Chroma)
   - Semantic search

2. **Features**
   - Real GPS navigation
   - AR campus tour
   - Voice authentication
   - Multi-user chat rooms

3. **Analytics**
   - Usage dashboard
   - Heatmaps
   - A/B testing

4. **Mobile**
   - React Native app
   - Push notifications
   - Offline mode

## 📝 License

MIT License - Production-ready enterprise system

## 👥 Support

For issues or questions, contact: support@campus-ai.edu
