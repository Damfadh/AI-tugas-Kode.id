# Gemini Multimodal API

A comprehensive Node.js project demonstrating Google Gemini API integration with multimodal capabilities for processing text, images, documents, and audio files.

## 🌟 Features

- **Text Processing**: Generate content, interactive chat with history support
- **Image Analysis**: Analyze images, extract text (OCR), compare multiple images
- **Document Processing**: Analyze documents, summarization, extract specific information
- **Audio Processing**: Transcription, content analysis, sentiment analysis
- **Multimodal Analysis**: Process multiple file types together, cross-reference information
- **Security**: Rate limiting, file validation, CORS protection
- **Scalable Architecture**: Modular design with proper error handling and cleanup

## 📋 Requirements

- Node.js 18.0.0 or higher
- Google Gemini API key
- npm or yarn package manager

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Navigate to the project directory
cd gemini-multimodal-api

# Install dependencies
npm install
```

### 2. Environment Setup

```bash
# Copy the environment template
cp .env.example .env
```

Edit the `.env` file and add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3000
NODE_ENV=development
```

**Getting a Gemini API Key:**
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy the key to your `.env` file

### 3. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

### 4. Test the API

```bash
# Run all tests
npm test

# Or test individual endpoints
node examples/text-examples.js
node examples/document-examples.js
node examples/multimodal-examples.js
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication
No authentication required for this demo. In production, implement proper API key validation.

### Rate Limits
- General endpoints: 100 requests per 15 minutes
- File upload endpoints: 50 requests per 15 minutes
- AI processing endpoints: 25 requests per 15 minutes

## 🔤 Text Endpoints

### Generate Text
```http
POST /api/text/generate
Content-Type: application/json

{
  "prompt": "Explain artificial intelligence in simple terms"
}
```

### Interactive Chat
```http
POST /api/text/chat
Content-Type: application/json

{
  "message": "Hello! How are you?",
  "history": [] // Optional chat history
}
```

## 🖼️ Image Endpoints

### Analyze Image
```http
POST /api/image/analyze
Content-Type: multipart/form-data

file: [image file]
prompt: "Describe this image in detail"
```

### Compare Images
```http
POST /api/image/compare
Content-Type: multipart/form-data

files: [multiple image files]
prompt: "Compare these images"
```

### Extract Text from Image (OCR)
```http
POST /api/image/extract-text
Content-Type: multipart/form-data

file: [image file]
```

## 📄 Document Endpoints

### Analyze Document
```http
POST /api/document/analyze
Content-Type: multipart/form-data

file: [document file]
prompt: "Analyze this document"
```

### Summarize Document
```http
POST /api/document/summarize
Content-Type: multipart/form-data

file: [document file]
length: "short" | "medium" | "long"
```

### Extract Information
```http
POST /api/document/extract-info
Content-Type: multipart/form-data

file: [document file]
query: "What is the project budget?"
```

## 🎵 Audio Endpoints

### Transcribe Audio
```http
POST /api/audio/transcribe
Content-Type: multipart/form-data

file: [audio file]
```

### Analyze Audio
```http
POST /api/audio/analyze
Content-Type: multipart/form-data

file: [audio file]
prompt: "Analyze this audio content"
```

### Audio Sentiment Analysis
```http
POST /api/audio/sentiment
Content-Type: multipart/form-data

file: [audio file]
```

## 🔀 Multimodal Endpoints

### Analyze Multiple Files
```http
POST /api/multimodal/analyze-all
Content-Type: multipart/form-data

images: [image files]
documents: [document files]
audio: [audio files]
prompt: "Analyze all files comprehensively"
```

### Cross-Reference Files
```http
POST /api/multimodal/cross-reference
Content-Type: multipart/form-data

images: [image files]
documents: [document files]
audio: [audio files]
focus: "specific aspect to focus on"
```

## 📁 Supported File Types

### Images
- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- WebP (.webp)

### Documents
- PDF (.pdf)
- Text files (.txt)
- Word documents (.doc, .docx)

### Audio
- MP3 (.mp3)
- WAV (.wav)
- MP4 Audio (.mp4)
- AAC (.aac)

## 🏗️ Project Structure

```
gemini-multimodal-api/
├── src/
│   ├── config/
│   │   └── config.js          # Configuration management
│   ├── middleware/
│   │   ├── upload.js          # File upload handling
│   │   └── rateLimiter.js     # Rate limiting
│   ├── routes/
│   │   ├── text.js            # Text processing routes
│   │   ├── image.js           # Image processing routes
│   │   ├── document.js        # Document processing routes
│   │   ├── audio.js           # Audio processing routes
│   │   └── multimodal.js      # Multimodal processing routes
│   ├── services/
│   │   └── geminiService.js   # Gemini API integration
│   └── app.js                 # Main application
├── examples/
│   ├── text-examples.js       # Text processing examples
│   ├── document-examples.js   # Document processing examples
│   ├── multimodal-examples.js # Multimodal examples
│   └── test-all.js           # Comprehensive tests
├── uploads/                   # Temporary file storage
├── package.json
├── .env.example
└── README.md
```

## 💡 Usage Examples

### Text Generation Example

```javascript
const axios = require('axios');

const response = await axios.post('http://localhost:3000/api/text/generate', {
  prompt: 'Write a haiku about programming'
});

console.log(response.data.data.response);
```

### Image Analysis Example

```javascript
const FormData = require('form-data');
const fs = require('fs');

const form = new FormData();
form.append('file', fs.createReadStream('image.jpg'));
form.append('prompt', 'What objects do you see in this image?');

const response = await axios.post('http://localhost:3000/api/image/analyze', form, {
  headers: form.getHeaders()
});

console.log(response.data.data.response);
```

### Document Analysis Example

```javascript
const form = new FormData();
form.append('file', fs.createReadStream('document.pdf'));
form.append('prompt', 'Summarize the key points of this document');

const response = await axios.post('http://localhost:3000/api/document/analyze', form, {
  headers: form.getHeaders()
});

console.log(response.data.data.response);
```

## 🔧 Configuration Options

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key | Required |
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment mode | development |
| `MAX_FILE_SIZE` | Maximum file size in bytes | 10485760 (10MB) |
| `UPLOAD_DIR` | Upload directory | uploads |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | 900000 (15 minutes) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |
| `ALLOWED_ORIGINS` | CORS allowed origins | http://localhost:3000 |

### Gemini Model Configuration

The service uses `gemini-1.5-flash` model with the following settings:
- Temperature: 0.9 (creativity level)
- Top K: 1
- Top P: 1
- Max Output Tokens: 2048

You can modify these in `src/config/config.js`.

## 🛡️ Security Features

- **File Type Validation**: Only allows specified file types
- **File Size Limits**: Configurable maximum file size
- **Rate Limiting**: Prevents API abuse
- **CORS Protection**: Configurable allowed origins
- **Automatic Cleanup**: Removes uploaded files after processing
- **Error Handling**: Comprehensive error handling and logging

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📝 Best Practices

### Error Handling
Always wrap API calls in try-catch blocks and handle errors gracefully.

### File Management
The API automatically cleans up uploaded files, but ensure your client applications handle file uploads properly.

### Rate Limiting
Be mindful of rate limits when making multiple requests. Implement exponential backoff for production applications.

### API Key Security
- Never commit API keys to version control
- Use environment variables for configuration
- Rotate API keys regularly in production

## 🐛 Troubleshooting

### Common Issues

1. **Server won't start**
   - Check if port 3000 is available
   - Verify Node.js version (18.0.0+)
   - Ensure all dependencies are installed

2. **API key errors**
   - Verify your Gemini API key is correct
   - Check if the API key has proper permissions
   - Ensure the .env file is properly configured

3. **File upload errors**
   - Check file size limits
   - Verify file type is supported
   - Ensure uploads directory has proper permissions

4. **Rate limit errors**
   - Wait for the rate limit window to reset
   - Implement exponential backoff in your client
   - Consider upgrading to a paid Gemini API plan

### Logging

The application logs important events to the console. In production, consider using a proper logging solution like Winston.

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review the examples in the `/examples` directory
3. Create an issue in the repository
4. Consult the [Google Gemini API documentation](https://ai.google.dev/docs)

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Google for the Gemini API
- The Node.js community for excellent packages
- Contributors and testers

---

**Happy coding! 🚀**

For more advanced implementations and production-ready features, consider exploring additional middleware, authentication systems, and monitoring solutions.
