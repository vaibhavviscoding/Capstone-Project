/**
 * Briefly Backend Server
 * Legal & Medical Document Summarizer
 */

// Load .env configuration natively in Node.js v20+
if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile();
  } catch (err) {
    // .env not present or optional, fall back to environment variables
  }
}

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const apiRoutes = require('./routes/apiRoutes');
const GeminiService = require('./services/geminiService');

const app = express();
const PORT = process.env.PORT || 5050;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Mount API routes
app.use('/api', apiRoutes);

// Resolve static frontend directory reliably across local runs
const localFrontendDir = path.join(__dirname, '../../frontend');
const publicFrontendDir = path.join(__dirname, '../../public');
const cwdFrontendDir = path.join(process.cwd(), 'frontend');
const frontendDir = fs.existsSync(localFrontendDir)
  ? localFrontendDir
  : fs.existsSync(publicFrontendDir)
    ? publicFrontendDir
    : cwdFrontendDir;
app.use(express.static(frontendDir));

// Fallback to index.html for client-side navigation (excluding API & static asset paths)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }
  if (/\.(?:js|css|png|jpe?g|webp|svg|ico|json|map|woff2?)$/i.test(req.path)) {
    return res.status(404).end();
  }
  const indexFile = path.join(frontendDir, 'index.html');
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  return res.status(404).json({ error: 'Not found' });
});

function startServer() {
  return app.listen(PORT, () => {
    const geminiReady = GeminiService.isAvailable();
    const model = GeminiService.getModel();

    console.log('================================================================');
    console.log('🏛️  Briefly - Legal & Medical Document Summarizer & Verifier');
    console.log('✨ Advancing UN SDG 10 & 16 for Legal & Medical Information Clarity');
    console.log(`🤖 AI Engine: Google Gemini API (${model}) [Free Tier: ${geminiReady ? 'ACTIVE' : 'READY (Key optional)'}]`);
    console.log(`🚀 Server active at: http://localhost:${PORT}`);
    console.log(`📊 API Health check: http://localhost:${PORT}/api/health`);
    console.log(`📑 Sample Documents: http://localhost:${PORT}/api/samples`);
    console.log('🛡️  Privacy: Zero retention ephemeral execution active');
    console.log('================================================================');
  });
}

if (require.main === module) {
  startServer();
}

app.startServer = startServer;
module.exports = app;
