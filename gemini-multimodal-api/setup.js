#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up Gemini Multimodal API Project...\n');

// Check Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

console.log(`📋 Node.js version: ${nodeVersion}`);

if (majorVersion < 18) {
  console.error('❌ Node.js 18.0.0 or higher is required');
  process.exit(1);
}

console.log('✅ Node.js version is compatible\n');

// Install dependencies
console.log('📦 Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed successfully\n');
} catch (error) {
  console.error('❌ Failed to install dependencies');
  process.exit(1);
}

// Setup environment file
const envPath = path.join(process.cwd(), '.env');
const envExamplePath = path.join(process.cwd(), '.env.example');

if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
  console.log('⚙️ Setting up environment file...');
  fs.copyFileSync(envExamplePath, envPath);
  console.log('✅ .env file created from .env.example\n');
} else if (fs.existsSync(envPath)) {
  console.log('⚙️ .env file already exists\n');
}

// Create uploads directory
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
  console.log('📁 Created uploads directory\n');
}

// Instructions
console.log('🎉 Setup completed successfully!\n');
console.log('📝 Next steps:');
console.log('1. Add your Gemini API key to the .env file:');
console.log('   GEMINI_API_KEY=your_api_key_here');
console.log('');
console.log('2. Get your API key from: https://makersuite.google.com/app/apikey');
console.log('');
console.log('3. Start the development server:');
console.log('   npm run dev');
console.log('');
console.log('4. Test the API endpoints:');
console.log('   npm test');
console.log('');
console.log('📖 Visit http://localhost:3000/api for API documentation');
console.log('❤️  Visit http://localhost:3000/health for health check');
console.log('');
console.log('Happy coding! 🚀');
