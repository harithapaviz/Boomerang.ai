import { defineConfig, createLogger } from 'vite';
import react from '@vitejs/plugin-react';

// Create a custom logger that suppresses http proxy error spam during startup
const logger = createLogger();
const originalWarn = logger.warn.bind(logger);
const originalError = logger.error.bind(logger);
const originalInfo = logger.info.bind(logger);

logger.warn = (msg, options) => {
  if (msg.includes('http proxy error') || msg.includes('ECONNREFUSED')) return;
  originalWarn(msg, options);
};

logger.error = (msg, options) => {
  if (msg.includes('http proxy error') || msg.includes('ECONNREFUSED')) return;
  originalError(msg, options);
};

logger.info = (msg, options) => {
  if (msg.includes('http proxy error') || msg.includes('ECONNREFUSED')) return;
  originalInfo(msg, options);
};

export default defineConfig({
  plugins: [react()],
  customLogger: logger,
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, res) => {
            // Silently handle startup proxy race condition — Express hasn't started yet
            if (!res.headersSent) {
              res.writeHead(502, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Backend starting up...' }));
            }
          });
        }
      }
    }
  }
});
