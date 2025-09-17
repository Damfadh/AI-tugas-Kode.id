const express = require('express');
const geminiService = require('../services/geminiService');
const { uploadFields, handleUploadError, cleanupOnError } = require('../middleware/upload');
const { uploadLimiter, aiProcessingLimiter } = require('../middleware/rateLimiter');
const fs = require('fs-extra');

const router = express.Router();

/**
 * @route POST /api/multimodal/analyze-all
 * @description Analyze multiple files of different types together
 * @access Public
 */
router.post('/analyze-all',
  uploadLimiter,
  cleanupOnError,
  uploadFields,
  handleUploadError,
  aiProcessingLimiter,
  async (req, res) => {
    try {
      const allFiles = [];
      const fileInfo = {};
      
      // Collect all uploaded files
      if (req.files.images) {
        allFiles.push(...req.files.images);
        fileInfo.images = req.files.images.map(f => f.originalname);
      }
      if (req.files.documents) {
        allFiles.push(...req.files.documents);
        fileInfo.documents = req.files.documents.map(f => f.originalname);
      }
      if (req.files.audio) {
        allFiles.push(...req.files.audio);
        fileInfo.audio = req.files.audio.map(f => f.originalname);
      }
      
      if (allFiles.length === 0) {
        return res.status(400).json({
          error: 'No files uploaded',
          message: 'Please upload at least one file (image, document, or audio)'
        });
      }
      
      const { prompt = 'Analyze all these files comprehensively. Describe their content, find relationships between them, and provide insights about the combined information.' } = req.body;
      
      // Validate file types
      const errors = [];
      for (const file of allFiles) {
        let category;
        if (req.files.images && req.files.images.includes(file)) category = 'images';
        else if (req.files.documents && req.files.documents.includes(file)) category = 'documents';
        else if (req.files.audio && req.files.audio.includes(file)) category = 'audio';
        
        if (!geminiService.isFileTypeAllowed(file.path, category)) {
          errors.push(`${file.originalname}: Invalid file type for ${category}`);
        }
      }
      
      if (errors.length > 0) {
        // Clean up all files
        await Promise.all(allFiles.map(file => fs.remove(file.path)));
        return res.status(400).json({
          error: 'Invalid file types',
          message: errors.join(', ')
        });
      }
      
      const filePaths = allFiles.map(file => file.path);
      const response = await geminiService.processMultipleFiles(filePaths, prompt);
      
      // Clean up uploaded files
      await Promise.all(filePaths.map(path => fs.remove(path)));
      
      res.json({
        success: true,
        data: {
          filesProcessed: fileInfo,
          totalFiles: allFiles.length,
          prompt: prompt,
          analysis: response,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Multimodal analysis error:', error);
      
      // Clean up files on error
      if (req.files) {
        const allFiles = [
          ...(req.files.images || []),
          ...(req.files.documents || []),
          ...(req.files.audio || [])
        ];
        await Promise.all(allFiles.map(file => fs.remove(file.path))).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Multimodal analysis failed',
        message: error.message
      });
    }
  }
);

/**
 * @route POST /api/multimodal/cross-reference
 * @description Cross-reference information between different types of files
 * @access Public
 */
router.post('/cross-reference',
  uploadLimiter,
  cleanupOnError,
  uploadFields,
  handleUploadError,
  aiProcessingLimiter,
  async (req, res) => {
    try {
      const allFiles = [];
      const fileInfo = {};
      
      // Collect all uploaded files
      if (req.files.images) {
        allFiles.push(...req.files.images);
        fileInfo.images = req.files.images.map(f => f.originalname);
      }
      if (req.files.documents) {
        allFiles.push(...req.files.documents);
        fileInfo.documents = req.files.documents.map(f => f.originalname);
      }
      if (req.files.audio) {
        allFiles.push(...req.files.audio);
        fileInfo.audio = req.files.audio.map(f => f.originalname);
      }
      
      if (allFiles.length < 2) {
        return res.status(400).json({
          error: 'Insufficient files',
          message: 'Please upload at least 2 files for cross-referencing'
        });
      }
      
      const { focus } = req.body;
      let prompt = 'Cross-reference the information in these files. Find connections, contradictions, and complementary information between them.';
      
      if (focus) {
        prompt += ` Focus specifically on: ${focus}`;
      }
      
      // Validate file types
      const errors = [];
      for (const file of allFiles) {
        let category;
        if (req.files.images && req.files.images.includes(file)) category = 'images';
        else if (req.files.documents && req.files.documents.includes(file)) category = 'documents';
        else if (req.files.audio && req.files.audio.includes(file)) category = 'audio';
        
        if (!geminiService.isFileTypeAllowed(file.path, category)) {
          errors.push(`${file.originalname}: Invalid file type for ${category}`);
        }
      }
      
      if (errors.length > 0) {
        // Clean up all files
        await Promise.all(allFiles.map(file => fs.remove(file.path)));
        return res.status(400).json({
          error: 'Invalid file types',
          message: errors.join(', ')
        });
      }
      
      const filePaths = allFiles.map(file => file.path);
      const response = await geminiService.processMultipleFiles(filePaths, prompt);
      
      // Clean up uploaded files
      await Promise.all(filePaths.map(path => fs.remove(path)));
      
      res.json({
        success: true,
        data: {
          filesProcessed: fileInfo,
          totalFiles: allFiles.length,
          focus: focus || 'General cross-reference',
          crossReference: response,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Cross-reference error:', error);
      
      // Clean up files on error
      if (req.files) {
        const allFiles = [
          ...(req.files.images || []),
          ...(req.files.documents || []),
          ...(req.files.audio || [])
        ];
        await Promise.all(allFiles.map(file => fs.remove(file.path))).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Cross-reference failed',
        message: error.message
      });
    }
  }
);

module.exports = router;
