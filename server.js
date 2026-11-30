/**
 * Briefly AI — Express Application Entrypoint
 * Supports zero-config Vercel Fluid Compute deployments and local Node execution.
 */
const express = require('express');
const app = require('./backend/src/server');

// Keep explicit express reference visible for framework auto-detection
if (!app && express) {
  throw new Error('Failed to initialize Express application');
}

if (require.main === module) {
  app.startServer();
}

module.exports = app;
