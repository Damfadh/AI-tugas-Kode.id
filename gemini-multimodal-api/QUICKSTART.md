# Quick Start Guide

## Prerequisites
- Node.js 18.0.0 or higher
- npm (comes with Node.js)
- Google Gemini API key

## Installation Steps

### 1. Install Node.js (if not already installed)
Download from: https://nodejs.org/

### 2. Install Dependencies
```powershell
npm install
```

### 3. Setup Environment
```powershell
copy .env.example .env
```

Then edit the `.env` file and add your Gemini API key:
```
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Get Your API Key
Visit: https://makersuite.google.com/app/apikey

### 5. Start the Server
```powershell
# Development mode
npm run dev

# Or production mode
npm start
```

### 6. Test the API
```powershell
npm test
```

## Quick Test

Once the server is running (http://localhost:3000), you can test with:

### Text Generation (using curl or PowerShell)
```powershell
$headers = @{'Content-Type'='application/json'}
$body = @{prompt='Explain AI in simple terms'} | ConvertTo-Json
Invoke-RestMethod -Uri 'http://localhost:3000/api/text/generate' -Method Post -Headers $headers -Body $body
```

### Health Check
```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/health'
```

### API Documentation
Visit: http://localhost:3000/api

## File Structure
```
src/
├── config/         # Configuration files
├── middleware/     # Express middleware
├── routes/         # API route handlers
├── services/       # Business logic
└── app.js          # Main application

examples/           # Usage examples and tests
uploads/           # Temporary file storage
```

## Next Steps
- Run the examples in the `examples/` folder
- Read the full documentation in README.md
- Explore the API endpoints at http://localhost:3000/api

Happy coding! 🚀
