const express = require('express');
const geminiService = require('../services/geminiService');
const { uploadSingle, handleUploadError, cleanupOnError } = require('../middleware/upload');
const { uploadLimiter, aiProcessingLimiter } = require('../middleware/rateLimiter');
const fs = require('fs-extra');

const router = express.Router();

/**
 * @route POST /api/document/analyze
 * @description Analyze an uploaded document with Gemini
 * @access Public
 */
router.post('/analyze',
  uploadLimiter,
  cleanupOnError,
  uploadSingle,
  handleUploadError,
  aiProcessingLimiter,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: 'No file uploaded',
          message: 'Please upload a document file'
        });
      }
      
      const { prompt = 'Analyze and summarize this document.' } = req.body;
      const documentPath = req.file.path;
      
      // Validate document type
      if (!geminiService.isFileTypeAllowed(documentPath, 'documents')) {
        await fs.remove(documentPath);
        return res.status(400).json({
          error: 'Invalid file type',
          message: 'Only document files (PDF, TXT, DOC, DOCX) are allowed'
        });
      }
      
      const response = await geminiService.processDocument(documentPath, prompt);
      
      // Clean up uploaded file
      await fs.remove(documentPath);
      
      res.json({
        success: true,
        data: {
          filename: req.file.originalname,
          prompt: prompt,
          response: response,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Document analysis error:', error);
      
      // Clean up file on error
      if (req.file && req.file.path) {
        await fs.remove(req.file.path).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Document analysis failed',
        message: error.message
      });
    }
  }
);

/**
 * @route POST /api/document/summarize
 * @description Summarize an uploaded document
 * @access Public
 */
router.post('/summarize',
  uploadLimiter,
  cleanupOnError,
  uploadSingle,
  handleUploadError,
  aiProcessingLimiter,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: 'No file uploaded',
          message: 'Please upload a document file'
        });
      }
      
      const { length = 'medium' } = req.body; // short, medium, long
      const documentPath = req.file.path;
      
      let prompt;
      switch (length) {
        case 'short':
          prompt = 'Provide a brief summary of this document in 2-3 sentences.';
          break;
        case 'long':
          prompt = 'Provide a detailed summary of this document, including key points, main arguments, and conclusions.';
          break;
        default:
          prompt = 'Provide a comprehensive summary of this document highlighting the main points and key information.';
      }
      
      // Validate document type
      if (!geminiService.isFileTypeAllowed(documentPath, 'documents')) {
        await fs.remove(documentPath);
        return res.status(400).json({
          error: 'Invalid file type',
          message: 'Only document files (PDF, TXT, DOC, DOCX) are allowed'
        });
      }
      
      const response = await geminiService.processDocument(documentPath, prompt);
      
      // Clean up uploaded file
      await fs.remove(documentPath);
      
      res.json({
        success: true,
        data: {
          filename: req.file.originalname,
          summaryLength: length,
          summary: response,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Document summarization error:', error);
      
      // Clean up file on error
      if (req.file && req.file.path) {
        await fs.remove(req.file.path).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Document summarization failed',
        message: error.message
      });
    }
  }
);

/**
 * @route POST /api/document/extract-info
 * @description Extract specific information from a document
 * @access Public
 */
router.post('/extract-info',
  uploadLimiter,
  cleanupOnError,
  uploadSingle,
  handleUploadError,
  aiProcessingLimiter,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: 'No file uploaded',
          message: 'Please upload a document file'
        });
      }
      
      const { query } = req.body;
      
      if (!query) {
        await fs.remove(req.file.path);
        return res.status(400).json({
          error: 'Missing required field',
          message: 'Query is required to specify what information to extract'
        });
      }
      
      const documentPath = req.file.path;
      const prompt = `Extract the following information from this document: ${query}. If the information is not available, clearly state that it was not found.`;
      
      // Validate document type
      if (!geminiService.isFileTypeAllowed(documentPath, 'documents')) {
        await fs.remove(documentPath);
        return res.status(400).json({
          error: 'Invalid file type',
          message: 'Only document files (PDF, TXT, DOC, DOCX) are allowed'
        });
      }
      
      const response = await geminiService.processDocument(documentPath, prompt);
      
      // Clean up uploaded file
      await fs.remove(documentPath);
      
      res.json({
        success: true,
        data: {
          filename: req.file.originalname,
          query: query,
          extractedInfo: response,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Information extraction error:', error);
      
      // Clean up file on error
      if (req.file && req.file.path) {
        await fs.remove(req.file.path).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Information extraction failed',
        message: error.message
      });
    }
  }
);

module.exports = router;
