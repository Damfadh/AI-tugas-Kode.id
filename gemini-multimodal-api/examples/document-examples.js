const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000/api';

/**
 * Example: Upload and analyze a document
 */
async function documentAnalysisExample() {
  console.log('📄 Document Analysis Example');
  console.log('=============================');
  
  // Create a sample document
  const documentContent = `
# Project Proposal: Smart City Initiative

## Executive Summary
The Smart City Initiative aims to integrate IoT sensors, AI analytics, and sustainable technologies 
to improve urban living conditions, reduce environmental impact, and enhance citizen services.

## Objectives
1. Implement smart traffic management systems
2. Deploy energy-efficient lighting solutions
3. Create air quality monitoring networks
4. Establish waste management optimization
5. Develop citizen engagement platforms

## Technology Stack
- IoT Sensors: Temperature, humidity, air quality, noise level sensors
- Connectivity: 5G networks, LoRaWAN for low-power devices
- Analytics: Machine learning algorithms for predictive analytics
- Cloud Infrastructure: AWS/Azure for data storage and processing
- Mobile App: React Native for citizen engagement

## Budget Estimate
- Phase 1 (Year 1): $2.5 million
- Phase 2 (Year 2): $3.2 million
- Phase 3 (Year 3): $1.8 million
- Total Project Cost: $7.5 million

## Expected Outcomes
- 30% reduction in traffic congestion
- 25% decrease in energy consumption
- 40% improvement in emergency response times
- 90% citizen satisfaction with digital services

## Timeline
The project will be implemented over 36 months with quarterly milestones and reviews.
  `;
  
  const documentPath = path.join(__dirname, 'smart-city-proposal.txt');
  fs.writeFileSync(documentPath, documentContent);
  
  try {
    const form = new FormData();
    form.append('file', fs.createReadStream(documentPath));
    form.append('prompt', 'Analyze this project proposal and provide insights about feasibility, potential challenges, and recommendations.');
    
    const response = await axios.post(`${BASE_URL}/document/analyze`, form, {
      headers: form.getHeaders(),
    });
    
    console.log('Document:', path.basename(documentPath));
    console.log('Analysis:', response.data.data.response);
    
    // Clean up
    fs.unlinkSync(documentPath);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
    if (fs.existsSync(documentPath)) fs.unlinkSync(documentPath);
  }
}

/**
 * Example: Document summarization with different lengths
 */
async function documentSummarizationExample() {
  console.log('\n📋 Document Summarization Example');
  console.log('==================================');
  
  const researchPaper = `
# The Impact of Artificial Intelligence on Modern Healthcare

## Abstract
This research examines the transformative effects of AI technologies on healthcare delivery, 
patient outcomes, and medical research. Our analysis covers machine learning applications 
in diagnostics, treatment optimization, and drug discovery.

## Introduction
Healthcare systems worldwide face increasing pressures from aging populations, rising costs, 
and the demand for personalized care. Artificial Intelligence offers promising solutions 
to these challenges through automation, pattern recognition, and predictive analytics.

## Methodology
We conducted a comprehensive review of 150 studies published between 2020-2024, analyzing 
AI implementations across various healthcare domains including radiology, pathology, 
cardiology, and oncology.

## Key Findings

### Diagnostic Accuracy
AI systems demonstrated superior performance in several areas:
- Medical imaging: 94% accuracy vs 87% human accuracy in lung cancer detection
- Pathology: 96% accuracy in identifying malignant tissue samples
- Cardiology: 91% accuracy in predicting heart failure within 6 months

### Treatment Optimization
Machine learning algorithms showed significant improvements in:
- Drug dosage recommendations (23% improvement in patient outcomes)
- Surgery planning (15% reduction in operative time)
- Treatment pathway selection (18% increase in treatment success rates)

### Cost Reduction
AI implementation resulted in:
- 35% reduction in diagnostic errors
- 28% decrease in unnecessary tests and procedures
- 42% improvement in hospital resource utilization

## Challenges and Limitations
Despite promising results, several challenges persist:
- Data privacy and security concerns
- Need for extensive training datasets
- Regulatory approval processes
- Integration with existing hospital systems
- Physician acceptance and training requirements

## Future Directions
The next phase of AI in healthcare will likely focus on:
- Personalized medicine based on genetic profiles
- Real-time patient monitoring through wearable devices
- AI-assisted robotic surgery
- Drug discovery acceleration through molecular modeling

## Conclusion
AI technologies have demonstrated significant potential to transform healthcare delivery, 
improve patient outcomes, and reduce costs. However, successful implementation requires 
careful consideration of ethical, regulatory, and technical challenges.
  `;
  
  const paperPath = path.join(__dirname, 'ai-healthcare-research.txt');
  fs.writeFileSync(paperPath, researchPaper);
  
  try {
    // Test different summary lengths
    const summaryTypes = ['short', 'medium', 'long'];
    
    for (const length of summaryTypes) {
      const form = new FormData();
      form.append('file', fs.createReadStream(paperPath));
      form.append('length', length);
      
      const response = await axios.post(`${BASE_URL}/document/summarize`, form, {
        headers: form.getHeaders(),
      });
      
      console.log(`\n${length.toUpperCase()} Summary:`);
      console.log(response.data.data.summary);
    }
    
    // Clean up
    fs.unlinkSync(paperPath);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
    if (fs.existsSync(paperPath)) fs.unlinkSync(paperPath);
  }
}

/**
 * Example: Extract specific information from document
 */
async function informationExtractionExample() {
  console.log('\n🔍 Information Extraction Example');
  console.log('==================================');
  
  const contractDocument = `
# Software Development Agreement

**Client:** TechCorp Industries Ltd.
**Developer:** Digital Solutions Inc.
**Date:** March 15, 2024
**Project:** E-commerce Platform Development

## Project Scope
Development of a comprehensive e-commerce platform including:
- User authentication and account management
- Product catalog with search functionality
- Shopping cart and checkout process
- Payment gateway integration (Stripe, PayPal)
- Admin dashboard for inventory management
- Mobile-responsive design

## Timeline
- Project Start: April 1, 2024
- Phase 1 Delivery: June 15, 2024
- Phase 2 Delivery: August 30, 2024
- Final Delivery: October 15, 2024
- Warranty Period: 6 months post-delivery

## Financial Terms
- Total Project Cost: $125,000
- Payment Schedule:
  - 30% deposit upon signing: $37,500
  - 40% upon Phase 1 completion: $50,000
  - 30% upon final delivery: $37,500

## Technical Requirements
- Frontend: React.js with TypeScript
- Backend: Node.js with Express
- Database: PostgreSQL
- Hosting: AWS EC2 with auto-scaling
- SSL Certificate and security compliance

## Deliverables
1. Complete source code with documentation
2. Database schema and migration scripts
3. User manual and admin guide
4. Technical documentation
5. Training sessions for client staff

## Support and Maintenance
- 6 months warranty for bug fixes
- Optional maintenance contract: $2,000/month
- 24/7 support during warranty period
- Regular security updates and patches
  `;
  
  const contractPath = path.join(__dirname, 'software-contract.txt');
  fs.writeFileSync(contractPath, contractDocument);
  
  try {
    const queries = [
      'What is the total project cost and payment schedule?',
      'Who are the parties involved in this contract?',
      'What are the key project deliverables?',
      'What is the project timeline with important dates?'
    ];
    
    for (const query of queries) {
      const form = new FormData();
      form.append('file', fs.createReadStream(contractPath));
      form.append('query', query);
      
      const response = await axios.post(`${BASE_URL}/document/extract-info`, form, {
        headers: form.getHeaders(),
      });
      
      console.log(`\nQuery: ${query}`);
      console.log('Answer:', response.data.data.extractedInfo);
    }
    
    // Clean up
    fs.unlinkSync(contractPath);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
    if (fs.existsSync(contractPath)) fs.unlinkSync(contractPath);
  }
}

/**
 * Run all document processing examples
 */
async function runDocumentExamples() {
  console.log('📚 Gemini Document Processing Examples');
  console.log('======================================');
  
  // Check if server is running
  try {
    await axios.get('http://localhost:3000/health');
    console.log('✅ Server is running\n');
  } catch (error) {
    console.error('❌ Server is not running. Please start the server with: npm start');
    return;
  }
  
  await documentAnalysisExample();
  await documentSummarizationExample();
  await informationExtractionExample();
  
  console.log('\n🎉 All document examples completed!');
}

if (require.main === module) {
  runDocumentExamples().catch(console.error);
}

module.exports = {
  documentAnalysisExample,
  documentSummarizationExample,
  informationExtractionExample,
  runDocumentExamples
};
