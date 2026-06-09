import app from './app';
import config from './config/app';
import { connectDatabase } from './config/database';
import { Server } from 'http';
import { startAnalysisWorker } from './workers/analysis.worker';

let server: Server;

// Handle synchronous Uncaught Exceptions
process.on('uncaughtException', (err: Error) => {
  console.error('[FATAL] UNCAUGHT EXCEPTION! Shutting down...', err.name, err.message, err.stack);
  process.exit(1);
});

const startServer = async (): Promise<void> => {
  // 1. Establish Mongoose Database Connection
  await connectDatabase();

  // Start background workers
  startAnalysisWorker();

  // 2. Start HTTP Server Listener
  const PORT = config.port;
  server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server successfully booted in ${config.env} mode on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api/v1/freebie`);
  });
};

startServer();

// Handle asynchronous Unhandled Rejections
process.on('unhandledRejection', (err: any) => {
  console.error('[FATAL] UNHANDLED REJECTION! Shutting down...', err?.name, err?.message, err?.stack);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

// Handle termination signals for Graceful Shutdown
process.on('SIGTERM', () => {
  console.log('[System] SIGTERM received. Shutting down gracefully...');
  if (server) {
    server.close(() => {
      console.log('[System] Process terminated successfully');
    });
  }
});
