const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

/**
 * Simple text generation example
 */
async function simpleTextExample() {
  console.log('📝 Simple Text Generation Example');
  console.log('=================================');
  
  try {
    const response = await axios.post(`${BASE_URL}/text/generate`, {
      prompt: 'Write a short story about a robot learning to paint.'
    });
    
    console.log('Response:', response.data.data.response);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

/**
 * Interactive chat example
 */
async function chatExample() {
  console.log('\n💬 Interactive Chat Example');
  console.log('============================');
  
  let chatHistory = [];
  
  try {
    // First message
    const response1 = await axios.post(`${BASE_URL}/text/chat`, {
      message: 'I\'m learning about Node.js. Can you help me understand async/await?',
      history: chatHistory
    });
    
    console.log('User: I\'m learning about Node.js. Can you help me understand async/await?');
    console.log('AI:', response1.data.data.response);
    
    chatHistory = response1.data.data.history;
    
    // Follow-up message
    const response2 = await axios.post(`${BASE_URL}/text/chat`, {
      message: 'Can you show me a practical example?',
      history: chatHistory
    });
    
    console.log('\nUser: Can you show me a practical example?');
    console.log('AI:', response2.data.data.response);
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

/**
 * Text summarization example
 */
async function textSummarizationExample() {
  console.log('\n📋 Text Summarization Example');
  console.log('==============================');
  
  const longText = `
Artificial Intelligence (AI) has revolutionized numerous industries and continues to shape the future of technology. 
Machine learning, a subset of AI, enables computers to learn and improve from experience without being explicitly programmed. 
Deep learning, which uses neural networks with multiple layers, has been particularly successful in areas such as image recognition, 
natural language processing, and speech recognition. 

The applications of AI are vast and growing. In healthcare, AI assists in diagnosing diseases, drug discovery, and personalized treatment plans. 
In finance, it's used for fraud detection, algorithmic trading, and risk assessment. The automotive industry leverages AI for autonomous vehicles, 
while e-commerce platforms use it for recommendation systems and customer service chatbots.

However, the rapid advancement of AI also raises important ethical considerations. Issues such as bias in AI systems, job displacement, 
privacy concerns, and the need for transparency in AI decision-making processes are being actively discussed by researchers, policymakers, 
and industry leaders. As AI continues to evolve, it's crucial to develop these technologies responsibly and ensure they benefit society as a whole.
  `;
  
  try {
    const response = await axios.post(`${BASE_URL}/text/generate`, {
      prompt: `Please summarize the following text in 3 key points:\n\n${longText}`
    });
    
    console.log('Original text length:', longText.length, 'characters');
    console.log('\nSummary:', response.data.data.response);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

/**
 * Creative writing example
 */
async function creativeWritingExample() {
  console.log('\n🎨 Creative Writing Example');
  console.log('============================');
  
  try {
    const response = await axios.post(`${BASE_URL}/text/generate`, {
      prompt: 'Write a haiku about programming and include an explanation of the metaphor used.'
    });
    
    console.log('Creative Response:', response.data.data.response);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

/**
 * Technical explanation example
 */
async function technicalExplanationExample() {
  console.log('\n🔧 Technical Explanation Example');
  console.log('=================================');
  
  try {
    const response = await axios.post(`${BASE_URL}/text/generate`, {
      prompt: 'Explain the concept of RESTful APIs in simple terms with examples. Include the main HTTP methods and their purposes.'
    });
    
    console.log('Technical Explanation:', response.data.data.response);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

/**
 * Run all text examples
 */
async function runTextExamples() {
  console.log('🧪 Gemini Text Processing Examples');
  console.log('===================================');
  
  // Check if server is running
  try {
    await axios.get('http://localhost:3000/health');
    console.log('✅ Server is running\n');
  } catch (error) {
    console.error('❌ Server is not running. Please start the server with: npm start');
    return;
  }
  
  await simpleTextExample();
  await chatExample();
  await textSummarizationExample();
  await creativeWritingExample();
  await technicalExplanationExample();
  
  console.log('\n🎉 All text examples completed!');
}

if (require.main === module) {
  runTextExamples().catch(console.error);
}

module.exports = {
  simpleTextExample,
  chatExample,
  textSummarizationExample,
  creativeWritingExample,
  technicalExplanationExample,
  runTextExamples
};
