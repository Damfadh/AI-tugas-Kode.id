const express = require('express');
const geminiService = require('../services/geminiService');
const { aiProcessingLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

/**
 * @route POST /api/text/generate
 * @description Process text-only input with Gemini
 * @access Public
 */
router.post('/generate', aiProcessingLimiter, async (req, res) => {
  try {
    const { prompt } = req.body;
    
    if (!prompt) {
      return res.status(400).json({
        error: 'Missing required field',
        message: 'Prompt is required'
      });
    }
    
    if (typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({
        error: 'Invalid prompt',
        message: 'Prompt must be a non-empty string'
      });
    }
    
    const response = await geminiService.processText(prompt);
    
    res.json({
      success: true,
      data: {
        prompt: prompt,
        response: response,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Text generation error:', error);
    res.status(500).json({
      error: 'Text generation failed',
      message: error.message
    });
  }
});

/**
 * @route POST /api/text/chat
 * @description Start or continue a chat session
 * @access Public
 */
router.post('/chat', aiProcessingLimiter, async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    
    if (!message) {
      return res.status(400).json({
        error: 'Missing required field',
        message: 'Message is required'
      });
    }
    
    const chat = geminiService.startChat(history);
    const result = await chat.sendMessage(message);
    const response = await result.response;
    
    res.json({
      success: true,
      data: {
        message: message,
        response: response.text(),
        history: [...history, 
          { role: 'user', parts: [{ text: message }] },
          { role: 'model', parts: [{ text: response.text() }] }
        ],
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: 'Chat failed',
      message: error.message
    });
  }
});

module.exports = router;
