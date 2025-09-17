const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs-extra');
const path = require('path');
const config = require('../config/config');

class GeminiService {
  constructor() {
    if (!config.gemini.apiKey) {
      throw new Error('Gemini API key is required. Please set GEMINI_API_KEY in your .env file.');
    }
    
    this.genAI = new GoogleGenerativeAI(config.gemini.apiKey);
    this.textModel = this.genAI.getGenerativeModel({ 
      model: config.gemini.models.textOnly,
      generationConfig: config.gemini.generationConfig,
      safetySettings: config.gemini.safetySettings,
    });
    
    this.multimodalModel = this.genAI.getGenerativeModel({ 
      model: config.gemini.models.multimodal,
      generationConfig: config.gemini.generationConfig,
      safetySettings: config.gemini.safetySettings,
    });
  }

  /**
   * Process text-only input
   * @param {string} prompt - The text prompt
   * @returns {Promise<string>} - Generated response
   */
  async processText(prompt) {
    try {
      const result = await this.textModel.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error processing text:', error);
      throw new Error('Failed to process text with Gemini API');
    }
  }

  /**
   * Process image with text prompt
   * @param {string} imagePath - Path to the image file
   * @param {string} prompt - Text prompt to accompany the image
   * @returns {Promise<string>} - Generated response
   */
  async processImage(imagePath, prompt = 'Describe this image in detail.') {
    try {
      // Read and encode the image
      const imageData = await this.fileToGenerativePart(imagePath);
      
      const result = await this.multimodalModel.generateContent([prompt, imageData]);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error processing image:', error);
      throw new Error('Failed to process image with Gemini API');
    }
  }

  /**
   * Process document (PDF, text files, etc.)
   * @param {string} documentPath - Path to the document file
   * @param {string} prompt - Text prompt to accompany the document
   * @returns {Promise<string>} - Generated response
   */
  async processDocument(documentPath, prompt = 'Analyze and summarize this document.') {
    try {
      const documentData = await this.fileToGenerativePart(documentPath);
      
      const result = await this.multimodalModel.generateContent([prompt, documentData]);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error processing document:', error);
      throw new Error('Failed to process document with Gemini API');
    }
  }

  /**
   * Process audio file
   * @param {string} audioPath - Path to the audio file
   * @param {string} prompt - Text prompt to accompany the audio
   * @returns {Promise<string>} - Generated response
   */
  async processAudio(audioPath, prompt = 'Transcribe and analyze this audio.') {
    try {
      const audioData = await this.fileToGenerativePart(audioPath);
      
      const result = await this.multimodalModel.generateContent([prompt, audioData]);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error processing audio:', error);
      throw new Error('Failed to process audio with Gemini API');
    }
  }

  /**
   * Process multiple files with a single prompt
   * @param {Array} filePaths - Array of file paths
   * @param {string} prompt - Text prompt
   * @returns {Promise<string>} - Generated response
   */
  async processMultipleFiles(filePaths, prompt = 'Analyze all these files and provide insights.') {
    try {
      const parts = [prompt];
      
      // Process each file and add to parts
      for (const filePath of filePaths) {
        const filePart = await this.fileToGenerativePart(filePath);
        parts.push(filePart);
      }
      
      const result = await this.multimodalModel.generateContent(parts);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error processing multiple files:', error);
      throw new Error('Failed to process multiple files with Gemini API');
    }
  }

  /**
   * Convert file to generative part for Gemini API
   * @param {string} filePath - Path to the file
   * @returns {Promise<Object>} - Generative part object
   */
  async fileToGenerativePart(filePath) {
    try {
      // Check if file exists
      if (!await fs.pathExists(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }

      const data = await fs.readFile(filePath);
      const mimeType = this.getMimeType(filePath);
      
      return {
        inlineData: {
          data: data.toString('base64'),
          mimeType: mimeType,
        },
      };
    } catch (error) {
      console.error('Error converting file to generative part:', error);
      throw new Error('Failed to process file');
    }
  }

  /**
   * Get MIME type based on file extension
   * @param {string} filePath - Path to the file
   * @returns {string} - MIME type
   */
  getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      // Images
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      
      // Documents
      '.pdf': 'application/pdf',
      '.txt': 'text/plain',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      
      // Audio
      '.mp3': 'audio/mpeg',
      '.wav': 'audio/wav',
      '.mp4': 'audio/mp4',
      '.aac': 'audio/aac',
      '.m4a': 'audio/mp4',
    };
    
    return mimeTypes[ext] || 'application/octet-stream';
  }

  /**
   * Validate file type against allowed types
   * @param {string} filePath - Path to the file
   * @param {string} category - File category (images, documents, audio)
   * @returns {boolean} - Whether file type is allowed
   */
  isFileTypeAllowed(filePath, category) {
    const mimeType = this.getMimeType(filePath);
    const allowedTypes = config.upload.allowedMimeTypes[category] || [];
    return allowedTypes.includes(mimeType);
  }

  /**
   * Generate a chat session for conversational AI
   * @param {Array} history - Chat history
   * @returns {Object} - Chat session
   */
  startChat(history = []) {
    return this.multimodalModel.startChat({
      history: history,
      generationConfig: config.gemini.generationConfig,
      safetySettings: config.gemini.safetySettings,
    });
  }
}

module.exports = new GeminiService();
