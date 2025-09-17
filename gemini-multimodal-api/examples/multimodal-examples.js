const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000/api';

/**
 * Create sample files for multimodal testing
 */
function createSampleFiles() {
  const sampleDir = path.join(__dirname, 'sample-files');
  if (!fs.existsSync(sampleDir)) {
    fs.mkdirSync(sampleDir);
  }
  
  // Create sample text document
  const textContent = `
# Product Launch Strategy - EcoSmart Water Bottle

## Product Overview
The EcoSmart Water Bottle is an innovative, smart hydration solution that combines sustainability with technology.

## Key Features
- Made from 100% recycled materials
- Built-in temperature sensor
- Hydration tracking via mobile app
- UV-C self-cleaning capability
- 24-hour temperature retention

## Target Market
- Health-conscious individuals aged 25-45
- Fitness enthusiasts and athletes
- Environmentally conscious consumers
- Tech-savvy professionals

## Marketing Strategy
1. Social media campaign focusing on sustainability
2. Partnerships with fitness influencers
3. Corporate wellness program sales
4. Retail placement in premium stores

## Pricing
- Retail Price: $89.99
- Wholesale Price: $45.00
- Manufacturing Cost: $28.50
- Expected Margin: 37%
  `;
  
  const imageDescription = `
[Sample Image Description - Replace with actual image]
This would be a product photo showing:
- The EcoSmart Water Bottle in an elegant studio setting
- Clean, modern design with a sleek black finish
- Visible LED display showing temperature
- Mobile app interface displayed on a smartphone nearby
- Sustainable packaging made from recycled materials
- Product being used in various scenarios (gym, office, outdoor activities)
  `;
  
  const audioTranscript = `
[Sample Audio Transcript - Replace with actual audio]
"Hi everyone, this is Sarah from the marketing team. I wanted to share some exciting news about our Q3 campaign results. The EcoSmart Water Bottle launch exceeded our expectations with a 150% increase in pre-orders compared to our initial projections. Customer feedback has been overwhelmingly positive, particularly regarding the UV-C cleaning feature and the mobile app integration. The sustainability angle really resonated with our target demographic. Moving forward, we're planning to expand into the corporate wellness market and explore partnerships with major gym chains. The team has done an incredible job, and I'm confident we'll continue this momentum into Q4."
  `;
  
  // Write sample files
  fs.writeFileSync(path.join(sampleDir, 'product-strategy.txt'), textContent);
  fs.writeFileSync(path.join(sampleDir, 'product-image-description.txt'), imageDescription);
  fs.writeFileSync(path.join(sampleDir, 'marketing-audio-transcript.txt'), audioTranscript);
  
  return sampleDir;
}

/**
 * Example: Analyze multiple file types together
 */
async function multiFileAnalysisExample() {
  console.log('🔀 Multi-File Analysis Example');
  console.log('===============================');
  
  const sampleDir = createSampleFiles();
  
  try {
    const form = new FormData();
    
    // Add different types of files
    form.append('documents', fs.createReadStream(path.join(sampleDir, 'product-strategy.txt')));
    form.append('documents', fs.createReadStream(path.join(sampleDir, 'product-image-description.txt')));
    form.append('documents', fs.createReadStream(path.join(sampleDir, 'marketing-audio-transcript.txt')));
    
    form.append('prompt', 'Analyze all these files related to the EcoSmart Water Bottle product launch. Provide a comprehensive overview of the product, marketing strategy, and campaign performance. Identify any inconsistencies or areas for improvement.');
    
    const response = await axios.post(`${BASE_URL}/multimodal/analyze-all`, form, {
      headers: form.getHeaders(),
    });
    
    console.log('Files analyzed:', response.data.data.filesProcessed);
    console.log('Total files:', response.data.data.totalFiles);
    console.log('\nComprehensive Analysis:');
    console.log(response.data.data.analysis);
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  } finally {
    // Clean up sample files
    fs.rmSync(sampleDir, { recursive: true, force: true });
  }
}

/**
 * Example: Cross-reference information between files
 */
async function crossReferenceExample() {
  console.log('\n🔍 Cross-Reference Analysis Example');
  console.log('====================================');
  
  // Create files with related but potentially conflicting information
  const file1Content = `
# Q1 Sales Report - EcoSmart Products
- EcoSmart Water Bottle: 15,000 units sold
- Average price: $84.99
- Customer satisfaction: 4.2/5
- Return rate: 3.5%
- Top markets: California, New York, Texas
  `;
  
  const file2Content = `
# Q1 Financial Summary
- EcoSmart Water Bottle Revenue: $1,275,000
- Units sold: 15,500 units
- Average selling price: $82.26
- Profit margin: 35%
- Marketing spend: $185,000
  `;
  
  const file3Content = `
# Customer Service Report Q1
- EcoSmart Water Bottle complaints: 680 cases
- Main issues: App connectivity (45%), Battery life (30%), Cleaning cycle (25%)
- Resolution rate: 89%
- Customer satisfaction post-resolution: 4.1/5
- Replacement rate: 4.2%
  `;
  
  const tempDir = path.join(__dirname, 'temp-cross-ref');
  fs.mkdirSync(tempDir, { recursive: true });
  
  fs.writeFileSync(path.join(tempDir, 'sales-report.txt'), file1Content);
  fs.writeFileSync(path.join(tempDir, 'financial-summary.txt'), file2Content);
  fs.writeFileSync(path.join(tempDir, 'customer-service.txt'), file3Content);
  
  try {
    const form = new FormData();
    
    form.append('documents', fs.createReadStream(path.join(tempDir, 'sales-report.txt')));
    form.append('documents', fs.createReadStream(path.join(tempDir, 'financial-summary.txt')));
    form.append('documents', fs.createReadStream(path.join(tempDir, 'customer-service.txt')));
    
    form.append('focus', 'sales figures, pricing inconsistencies, and customer satisfaction metrics');
    
    const response = await axios.post(`${BASE_URL}/multimodal/cross-reference`, form, {
      headers: form.getHeaders(),
    });
    
    console.log('Cross-reference focus:', response.data.data.focus);
    console.log('\nCross-Reference Analysis:');
    console.log(response.data.data.crossReference);
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  } finally {
    // Clean up
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

/**
 * Example: Business intelligence from mixed content
 */
async function businessIntelligenceExample() {
  console.log('\n📊 Business Intelligence Example');
  console.log('=================================');
  
  const meetingNotes = `
# Strategic Planning Meeting - March 2024

## Attendees
- CEO: John Smith
- CTO: Sarah Johnson
- Marketing Director: Mike Chen
- Product Manager: Lisa Wang

## Key Decisions
1. Expand EcoSmart product line to include food containers
2. Increase marketing budget by 40% for Q2
3. Explore partnership with major retail chains
4. Invest in AI-powered customer service chatbot

## Action Items
- Product team to develop prototypes by May 15
- Marketing to prepare partnership proposals
- IT to evaluate chatbot solutions
- Finance to model expansion costs

## Concerns Raised
- Supply chain reliability for new materials
- Competition from established brands
- Customer data privacy regulations
  `;
  
  const marketResearch = `
# Market Research Summary - Smart Home Products

## Market Size
- Global smart home market: $80.2 billion (2024)
- Annual growth rate: 24.3%
- Smart kitchen segment: $12.8 billion

## Consumer Trends
- 67% prioritize sustainability features
- 78% willing to pay premium for smart features
- 52% concerned about data privacy
- 85% research products online before buying

## Competitive Landscape
- Market leader: SmartLife Corp (28% share)
- Our current position: 3.2% market share
- Key differentiator: Sustainability focus
- Price sensitivity: High in budget segment

## Opportunities
- Corporate wellness programs growing 35% annually
- B2B market largely untapped
- International expansion potential
- Technology partnerships
  `;
  
  const tempDir = path.join(__dirname, 'temp-bi');
  fs.mkdirSync(tempDir, { recursive: true });
  
  fs.writeFileSync(path.join(tempDir, 'meeting-notes.txt'), meetingNotes);
  fs.writeFileSync(path.join(tempDir, 'market-research.txt'), marketResearch);
  
  try {
    const form = new FormData();
    
    form.append('documents', fs.createReadStream(path.join(tempDir, 'meeting-notes.txt')));
    form.append('documents', fs.createReadStream(path.join(tempDir, 'market-research.txt')));
    
    form.append('prompt', 'Act as a business intelligence analyst. Based on these documents, provide strategic recommendations for the company\'s growth. Identify opportunities, risks, and actionable insights. Consider market positioning, competitive advantages, and potential challenges.');
    
    const response = await axios.post(`${BASE_URL}/multimodal/analyze-all`, form, {
      headers: form.getHeaders(),
    });
    
    console.log('Business Intelligence Analysis:');
    console.log(response.data.data.analysis);
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  } finally {
    // Clean up
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

/**
 * Run all multimodal examples
 */
async function runMultimodalExamples() {
  console.log('🔀 Gemini Multimodal Processing Examples');
  console.log('=========================================');
  
  // Check if server is running
  try {
    await axios.get('http://localhost:3000/health');
    console.log('✅ Server is running\n');
  } catch (error) {
    console.error('❌ Server is not running. Please start the server with: npm start');
    return;
  }
  
  await multiFileAnalysisExample();
  await crossReferenceExample();
  await businessIntelligenceExample();
  
  console.log('\n🎉 All multimodal examples completed!');
  console.log('\n📝 Note: These examples use text files as placeholders.');
  console.log('For real-world usage, replace with actual images and audio files.');
}

if (require.main === module) {
  runMultimodalExamples().catch(console.error);
}

module.exports = {
  multiFileAnalysisExample,
  crossReferenceExample,
  businessIntelligenceExample,
  runMultimodalExamples
};
