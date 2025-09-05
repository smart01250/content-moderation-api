# Content Moderation API

A TypeScript-based web API for moderating social media content before posting. This system flags problematic content using multiple detection algorithms.

## 🚀 Features

- **Profanity Detection**: Identifies and flags inappropriate language
- **Spam Detection**: Detects spam patterns, repeated characters, and promotional content
- **Toxicity Detection**: Identifies harmful, threatening, or abusive content
- **Hate Speech Detection**: Flags content containing hate speech keywords
- **Sentiment Analysis**: Detects highly negative sentiment
- **Aggressive Formatting**: Identifies excessive use of capital letters
- **Batch Processing**: Support for moderating multiple content items at once

## 🛠️ Technology Stack

- **TypeScript**: Type-safe JavaScript
- **Express.js**: Web framework
- **Jest**: Testing framework
- **Node.js**: Runtime environment

## 📦 Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Start the server
npm start

# Or run in development mode
npm run dev
```

## � API Documentation

Once the server is running, you can access:

- **Interactive Swagger UI**: http://localhost:3000/api-docs
- **API Information**: http://localhost:3000/
- **Health Check**: http://localhost:3000/health

The Swagger documentation provides a complete interactive interface where you can test all endpoints directly from your browser.

## �🔧 API Endpoints

### GET /
Returns API documentation and usage information.

### GET /health
Health check endpoint.

### GET /api-docs
Interactive Swagger/OpenAPI documentation with testing interface.

### POST /moderate
Moderate a single piece of content.

**Request Body:**
```json
{
  "text": "Content to moderate",
  "metadata": {
    "platform": "twitter",
    "userId": "user123",
    "timestamp": "2023-08-15T10:30:00Z"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "isProblematic": true,
    "confidence": 0.8,
    "reasons": ["Contains profanity: damn"],
    "severity": "medium",
    "categories": ["profanity"]
  },
  "timestamp": "2023-08-15T10:30:00Z"
}
```

### POST /moderate/batch
Moderate multiple content items at once (max 100 items).

**Request Body:**
```json
{
  "items": [
    {
      "text": "First content to moderate",
      "metadata": { "platform": "twitter" }
    },
    {
      "text": "Second content to moderate",
      "metadata": { "platform": "facebook" }
    }
  ]
}
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage
```

## 🔍 Moderation Algorithm

The content moderation system uses multiple detection methods:

### 1. Profanity Filter
- Maintains a list of inappropriate words
- Checks for exact matches in content
- Assigns medium severity when detected

### 2. Spam Detection
- Detects repeated characters (e.g., "aaaaa")
- Identifies promotional language ("buy now", "click here")
- Flags suspicious URLs
- Assigns medium severity

### 3. Toxicity Detection
- Identifies threatening language
- Detects self-harm suggestions
- Flags personal attacks
- Assigns high severity

### 4. Hate Speech Detection
- Maintains keyword list for hate speech
- Checks for extremist terminology
- Assigns high severity

### 5. Sentiment Analysis
- Simple word-based sentiment scoring
- Flags highly negative content
- Assigns low to medium severity

### 6. Formatting Analysis
- Detects excessive capital letters (>60% caps)
- Identifies aggressive formatting patterns
- Assigns low severity

## Response Format

Each moderation result includes:

- `isProblematic`: Boolean indicating if content should be flagged
- `confidence`: Numerical score (0-1) indicating confidence level
- `reasons`: Array of human-readable explanations
- `severity`: Risk level (low/medium/high)
- `categories`: Array of violation categories detected

## Usage Examples

### Example 1: Clean Content
```bash
curl -X POST http://localhost:3000/moderate \
  -H "Content-Type: application/json" \
  -d '{"text": "Having a great day at the beach!"}'
```

Response:
```json
{
  "success": true,
  "data": {
    "isProblematic": false,
    "confidence": 0,
    "reasons": [],
    "severity": "low",
    "categories": []
  }
}
```

### Example 2: Problematic Content
```bash
curl -X POST http://localhost:3000/moderate \
  -H "Content-Type: application/json" \
  -d '{"text": "This is fucking terrible!"}'
```

Response:
```json
{
  "success": true,
  "data": {
    "isProblematic": true,
    "confidence": 0.3,
    "reasons": ["Contains profanity: fucking"],
    "severity": "medium",
    "categories": ["profanity"]
  }
}
```

## 🔒 Security Features

- Input validation and sanitization
- Request size limits (10MB max)
- Rate limiting ready (can be added with middleware)
- CORS and Helmet security headers
- Error handling and logging

## 🎯 Design Decisions

1. **Modular Architecture**: Separate moderation logic from API logic
2. **Multiple Detection Methods**: Layered approach for better accuracy
3. **Confidence Scoring**: Allows for threshold-based decisions
4. **Extensible Design**: Easy to add new detection methods
5. **TypeScript**: Type safety and better developer experience

## 🚀 Deployment

The application is ready for deployment to any Node.js hosting platform:

- Heroku
- Vercel
- AWS Lambda
- Google Cloud Functions
- Traditional VPS

## 📈 Future Improvements

- Machine learning-based classification
- Language detection and multi-language support
- User reputation scoring
- Context-aware moderation
- Real-time learning from feedback
- Integration with external moderation APIs

## 📝 License

MIT License - feel free to use this code for your projects.

---

**Note**: This is a demonstration project created for a technical interview. In production, you would want to use more sophisticated ML models and comprehensive datasets for content moderation.
