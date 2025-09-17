const express = require('express');
const geminiService = require('../services/geminiService');
const { uploadSingle, handleUploadError, cleanupOnError } = require('../middleware/upload');
const { uploadLimiter, aiProcessingLimiter } = require('../middleware/rateLimiter');
const fs = require('fs-extra');

const router = express.Router();

/**
 * @route POST /api/audio/transcribe
 * @description Transcribe an uploaded audio file with Gemini
 * @access Public
 */
router.post('/transcribe',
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
          message: 'Please upload an audio file'
        });
      }
      
      const audioPath = req.file.path;
      const prompt = 'Transcribe this audio file accurately. Provide the exact spoken words.';
      
      // Validate audio type
      if (!geminiService.isFileTypeAllowed(audioPath, 'audio')) {
        await fs.remove(audioPath);
        return res.status(400).json({
          error: 'Invalid file type',
          message: 'Only audio files (MP3, WAV, MP4, AAC) are allowed'
        });
      }
      
      const response = await geminiService.processAudio(audioPath, prompt);
      
      // Clean up uploaded file
      await fs.remove(audioPath);
      
      res.json({
        success: true,
        data: {
          filename: req.file.originalname,
          transcription: response,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Audio transcription error:', error);
      
      // Clean up file on error
      if (req.file && req.file.path) {
        await fs.remove(req.file.path).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Audio transcription failed',
        message: error.message
      });
    }
  }
);

/**
 * @route POST /api/audio/analyze
 * @description Analyze an uploaded audio file with Gemini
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
          message: 'Please upload an audio file'
        });
      }
      
      const { prompt = 'Analyze this audio content. Provide insights about the speaker, tone, content, and any notable features.' } = req.body;
      const audioPath = req.file.path;
      
      // Validate audio type
      if (!geminiService.isFileTypeAllowed(audioPath, 'audio')) {
        await fs.remove(audioPath);
        return res.status(400).json({
          error: 'Invalid file type',
          message: 'Only audio files (MP3, WAV, MP4, AAC) are allowed'
        });
      }
      
      const response = await geminiService.processAudio(audioPath, prompt);
      
      // Clean up uploaded file
      await fs.remove(audioPath);
      
      res.json({
        success: true,
        data: {
          filename: req.file.originalname,
          prompt: prompt,
          analysis: response,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Audio analysis error:', error);
      
      // Clean up file on error
      if (req.file && req.file.path) {
        await fs.remove(req.file.path).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Audio analysis failed',
        message: error.message
      });
    }
  }
);

/**
 * @route POST /api/audio/sentiment
 * @description Analyze sentiment of an uploaded audio file
 * @access Public
 */
router.post('/sentiment',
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
          message: 'Please upload an audio file'
        });
      }
      
      const audioPath = req.file.path;
      const prompt = 'Analyze the sentiment and emotional tone of this audio. Provide insights about the speaker\'s mood, emotions, and overall sentiment (positive, negative, neutral). Also identify any emotional indicators in the voice.';
      
      // Validate audio type
      if (!geminiService.isFileTypeAllowed(audioPath, 'audio')) {
        await fs.remove(audioPath);
        return res.status(400).json({
          error: 'Invalid file type',
          message: 'Only audio files (MP3, WAV, MP4, AAC) are allowed'
        });
      }
      
      const response = await geminiService.processAudio(audioPath, prompt);
      
      // Clean up uploaded file
      await fs.remove(audioPath);
      
      res.json({
        success: true,
        data: {
          filename: req.file.originalname,
          sentimentAnalysis: response,
          timestamp: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('Audio sentiment analysis error:', error);
      
      // Clean up file on error
      if (req.file && req.file.path) {
        await fs.remove(req.file.path).catch(console.error);
      }
      
      res.status(500).json({
        error: 'Audio sentiment analysis failed',
        message: error.message
      });
    }
  }
);

module.exports = router;
