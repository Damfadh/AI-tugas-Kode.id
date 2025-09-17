const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs-extra');

const config = require('./config/config');
const { generalLimiter } = require('./middleware/rateLimiter');

// Import routes
const textRoutes = require('./routes/text');
const imageRoutes = require('./routes/image');
const documentRoutes = require('./routes/document');
const audioRoutes = require('./routes/audio');
const multimodalRoutes = require('./routes/multimodal');

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: config.cors.allowedOrigins,
  optionsSuccessStatus: 200
}));

// Rate limiting
app.use(generalLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure upload directory exists
fs.ensureDirSync(config.upload.uploadDir);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.server.nodeEnv,
    version: require('../package.json').version
  });
});

// API documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'Gemini Multimodal API',
    version: require('../package.json').version,
    description: 'A comprehensive Node.js API for integrating with Google Gemini for multimodal AI processing',
    endpoints: {
      text: {
        '/api/text/generate': 'POST - Generate text response from prompt',
        '/api/text/chat': 'POST - Interactive chat with history support'
      },
      image: {
        '/api/image/analyze': 'POST - Analyze uploaded images',
        '/api/image/compare': 'POST - Compare multiple images',
        '/api/image/extract-text': 'POST - Extract text from images (OCR)'
      },
      document: {
        '/api/document/analyze': 'POST - Analyze uploaded documents',
        '/api/document/summarize': 'POST - Summarize documents',
        '/api/document/extract-info': 'POST - Extract specific information'
      },
      audio: {
        '/api/audio/transcribe': 'POST - Transcribe audio files',
        '/api/audio/analyze': 'POST - Analyze audio content',
        '/api/audio/sentiment': 'POST - Analyze audio sentiment'
      },
      multimodal: {
        '/api/multimodal/analyze-all': 'POST - Analyze multiple file types together',
        '/api/multimodal/cross-reference': 'POST - Cross-reference information between files'
      }
    },
    supportedFileTypes: {
      images: ['JPEG', 'PNG', 'GIF', 'WebP'],
      documents: ['PDF', 'TXT', 'DOC', 'DOCX'],
      audio: ['MP3', 'WAV', 'MP4', 'AAC']
    },
    limits: {
      maxFileSize: `${config.upload.maxFileSize / (1024 * 1024)}MB`,
      maxFilesPerRequest: 5,
      rateLimiting: `${config.rateLimit.maxRequests} requests per ${config.rateLimit.windowMs / 60000} minutes`
    }
  });
});

// Mount API routes
app.use('/api/text', textRoutes);
app.use('/api/image', imageRoutes);
app.use('/api/document', documentRoutes);
app.use('/api/audio', audioRoutes);
app.use('/api/multimodal', multimodalRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found',
    availableEndpoints: '/api'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  // Don't send error details in production
  const isDevelopment = config.server.nodeEnv === 'development';
  
  res.status(error.status || 500).json({
    error: error.name || 'Internal Server Error',
    message: error.message || 'Something went wrong',
    ...(isDevelopment && { stack: error.stack })
  });
});

// Start server
const PORT = config.server.port;
const server = app.listen(PORT, () => {
  console.log('🚀 Gemini Multimodal API Server Started');
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${config.server.nodeEnv}`);
  console.log(`📖 API Documentation: http://localhost:${PORT}/api`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
  
  if (!config.gemini.apiKey) {
    console.log('⚠️  WARNING: GEMINI_API_KEY not set. Please configure your API key in .env file.');
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Process terminated');
    process.exit(0);
  });
});

module.exports = app;
