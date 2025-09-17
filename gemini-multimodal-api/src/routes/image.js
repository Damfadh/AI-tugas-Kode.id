const express = require('express');
const geminiService = require('../services/geminiService');
const { uploadSingle, handleUploadError, cleanupOnError, validateFiles } = require('../middleware/upload');
const { uploadLimiter, aiProcessingLimiter } = require('../middleware/rateLimiter');
const fs = require('fs-extra');

const router = express.Router();

/**
 * @route POST /api/image/analyze
 * @description Analyze an uploaded image with Gemini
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
          message: 'Please upload an image file'
        });
      }
      
      const { prompt = 'Describe this image in detail.' } = req.body;
      const imagePath = req.file.path;
      
      // Validate image type
      if (!geminiService.isFileTypeAllowed(imagePath, 'images')) {
        await fs.remove(imagePath);
        return res.status(400).json({
          error: 'Invalid file type',
          message: 'Only image files (JPEG, PNG, GIF, WebP) are allowed'
        });
      }
      
      const response = await geminiService.processImage(imagePath, prompt);
      
      // Clean up uploaded file
      await fs.remove(imagePath);
      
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
      console.error('Image analysis error:', error);
      
      // Clean up file on error
      if (req.file && req.file.path) {
        await fs.remove(req.file.path).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Image analysis failed',
        message: error.message
      });
    }
  }
);

/**
 * @route POST /api/image/compare
 * @description Compare multiple images
 * @access Public
 */
router.post('/compare',
  uploadLimiter,
  cleanupOnError,
  require('../middleware/upload').uploadMultiple,
  handleUploadError,
  aiProcessingLimiter,
  async (req, res) => {
    try {
      if (!req.files || req.files.length < 2) {
        return res.status(400).json({
          error: 'Insufficient files',
          message: 'Please upload at least 2 images to compare'
        });
      }
      
      const { prompt = 'Compare these images and describe the differences and similarities.' } = req.body;
      const imagePaths = req.files.map(file => file.path);
      
      // Validate all files are images
      for (const imagePath of imagePaths) {
        if (!geminiService.isFileTypeAllowed(imagePath, 'images')) {
          // Clean up all files
          await Promise.all(imagePaths.map(path => fs.remove(path)));
          return res.status(400).json({
            error: 'Invalid file type',
            message: 'All files must be images (JPEG, PNG, GIF, WebP)'
          });
        }
      }
      
      const response = await geminiService.processMultipleFiles(imagePaths, prompt);
      
      // Clean up uploaded files
      await Promise.all(imagePaths.map(path => fs.remove(path)));
      
      res.json({
        success: true,
        data: {
          filenames: req.files.map(file => file.originalname),
          prompt: prompt,
          response: response,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Image comparison error:', error);
      
      // Clean up files on error
      if (req.files) {
        await Promise.all(req.files.map(file => fs.remove(file.path))).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Image comparison failed',
        message: error.message
      });
    }
  }
);

/**
 * @route POST /api/image/extract-text
 * @description Extract text from an image (OCR)
 * @access Public
 */
router.post('/extract-text',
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
          message: 'Please upload an image file'
        });
      }
      
      const imagePath = req.file.path;
      const prompt = 'Extract all text from this image. Provide the text exactly as it appears, maintaining formatting where possible.';
      
      // Validate image type
      if (!geminiService.isFileTypeAllowed(imagePath, 'images')) {
        await fs.remove(imagePath);
        return res.status(400).json({
          error: 'Invalid file type',
          message: 'Only image files (JPEG, PNG, GIF, WebP) are allowed'
        });
      }
      
      const response = await geminiService.processImage(imagePath, prompt);
      
      // Clean up uploaded file
      await fs.remove(imagePath);
      
      res.json({
        success: true,
        data: {
          filename: req.file.originalname,
          extractedText: response,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Text extraction error:', error);
      
      // Clean up file on error
      if (req.file && req.file.path) {
        await fs.remove(req.file.path).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Text extraction failed',
        message: error.message
      });
    }
  }
);

module.exports = router;
