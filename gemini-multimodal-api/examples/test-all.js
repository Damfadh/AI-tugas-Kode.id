const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// Base URL for the API
const BASE_URL = 'http://localhost:3000/api';

/**
 * Test text generation endpoint
 */
async function testTextGeneration() {
  console.log('\n🔤 Testing Text Generation...');
  
  try {
    const response = await axios.post(`${BASE_URL}/text/generate`, {
      prompt: 'Explain the concept of artificial intelligence in simple terms.'
    });
    
    console.log('✅ Success:', response.data.data.response.substring(0, 100) + '...');
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

/**
 * Test chat endpoint
 */
async function testChat() {
  console.log('\n💬 Testing Chat...');
  
  try {
    // First message
    const response1 = await axios.post(`${BASE_URL}/text/chat`, {
      message: 'Hello! What is machine learning?'
    });
    
    console.log('✅ First message response:', response1.data.data.response.substring(0, 100) + '...');
    
    // Follow-up message with history
    const response2 = await axios.post(`${BASE_URL}/text/chat`, {
      message: 'Can you give me a practical example?',
      history: response1.data.data.history
    });
    
    console.log('✅ Follow-up response:', response2.data.data.response.substring(0, 100) + '...');
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

/**
 * Test image analysis (requires sample image)
 */
async function testImageAnalysis() {
  console.log('\n🖼️ Testing Image Analysis...');
  
  // Create a simple test image or use existing one
  const testImagePath = path.join(__dirname, 'sample-image.txt');
  
  // Create a placeholder if image doesn't exist
  if (!fs.existsSync(testImagePath)) {
    console.log('⚠️ No sample image found. Creating placeholder...');
    fs.writeFileSync(testImagePath, 'This is a placeholder for testing. Replace with actual image file.');
    console.log('📝 Please replace sample-image.txt with an actual image file (JPEG, PNG, etc.) for testing');
    return;
  }
  
  try {
    const form = new FormData();
    form.append('file', fs.createReadStream(testImagePath));
    form.append('prompt', 'Describe what you see in this image.');
    
    const response = await axios.post(`${BASE_URL}/image/analyze`, form, {
      headers: {
        ...form.getHeaders(),
      },
    });
    
    console.log('✅ Success:', response.data.data.response.substring(0, 100) + '...');
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

/**
 * Test document analysis
 */
async function testDocumentAnalysis() {
  console.log('\n📄 Testing Document Analysis...');
  
  // Create a sample text document
  const testDocPath = path.join(__dirname, 'sample-document.txt');
  const sampleContent = `
# Sample Document for Testing

This is a sample document created for testing the Gemini Multimodal API.

## Key Points:
1. Artificial Intelligence is transforming industries
2. Machine Learning enables computers to learn from data
3. Natural Language Processing helps computers understand human language
4. Computer Vision allows machines to interpret visual information

## Conclusion:
AI technologies are becoming increasingly important in modern applications.
  `;
  
  fs.writeFileSync(testDocPath, sampleContent);
  
  try {
    const form = new FormData();
    form.append('file', fs.createReadStream(testDocPath));
    form.append('prompt', 'Summarize the main points of this document.');
    
    const response = await axios.post(`${BASE_URL}/document/analyze`, form, {
      headers: {
        ...form.getHeaders(),
      },
    });
    
    console.log('✅ Success:', response.data.data.response.substring(0, 100) + '...');
    
    // Clean up
    fs.unlinkSync(testDocPath);
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    // Clean up on error
    if (fs.existsSync(testDocPath)) {
      fs.unlinkSync(testDocPath);
    }
  }
}

/**
 * Test audio analysis (placeholder)
 */
async function testAudioAnalysis() {
  console.log('\n🎵 Testing Audio Analysis...');
  
  const testAudioPath = path.join(__dirname, 'sample-audio.txt');
  
  if (!fs.existsSync(testAudioPath)) {
    console.log('⚠️ No sample audio found. Creating placeholder...');
    fs.writeFileSync(testAudioPath, 'This is a placeholder for testing. Replace with actual audio file.');
    console.log('📝 Please replace sample-audio.txt with an actual audio file (MP3, WAV, etc.) for testing');
    return;
  }
  
  console.log('📝 Please add a real audio file for testing audio functionality');
}

/**
 * Test multimodal analysis
 */
async function testMultimodalAnalysis() {
  console.log('\n🔀 Testing Multimodal Analysis...');
  
  // Create sample files
  const textPath = path.join(__dirname, 'multimodal-text.txt');
  const sampleText = 'This document discusses the benefits of renewable energy sources like solar and wind power.';
  fs.writeFileSync(textPath, sampleText);
  
  try {
    const form = new FormData();
    form.append('documents', fs.createReadStream(textPath));
    form.append('prompt', 'Analyze all uploaded files and provide comprehensive insights.');
    
    const response = await axios.post(`${BASE_URL}/multimodal/analyze-all`, form, {
      headers: {
        ...form.getHeaders(),
      },
    });
    
    console.log('✅ Success:', response.data.data.analysis.substring(0, 100) + '...');
    
    // Clean up
    fs.unlinkSync(textPath);
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    // Clean up on error
    if (fs.existsSync(textPath)) {
      fs.unlinkSync(textPath);
    }
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('🧪 Starting Gemini Multimodal API Tests');
  console.log('=====================================');
  
  // Check if server is running
  try {
    await axios.get('http://localhost:3000/health');
    console.log('✅ Server is running');
  } catch (error) {
    console.error('❌ Server is not running. Please start the server with: npm start');
    return;
  }
  
  await testTextGeneration();
  await testChat();
  await testImageAnalysis();
  await testDocumentAnalysis();
  await testAudioAnalysis();
  await testMultimodalAnalysis();
  
  console.log('\n🎉 All tests completed!');
  console.log('\n📝 Notes:');
  console.log('- Replace placeholder files with actual media files for complete testing');
  console.log('- Make sure your GEMINI_API_KEY is properly configured in .env file');
}

// Add axios as a dependency if running directly
if (require.main === module) {
  // Install axios if not available
  try {
    require('axios');
  } catch (error) {
    console.log('Installing axios for testing...');
    require('child_process').execSync('npm install axios form-data', { stdio: 'inherit' });
  }
  
  runAllTests().catch(console.error);
}

module.exports = {
  testTextGeneration,
  testChat,
  testImageAnalysis,
  testDocumentAnalysis,
  testAudioAnalysis,
  testMultimodalAnalysis,
  runAllTests
};
