import app from "./app";
import dotenv from "dotenv";
import { logger } from "./utils/logger";
import { connectDatabase, disconnectDatabase } from "./config/database";

dotenv.config();

const PORT = process.env.PORT || 5000;

// Connect to database and start server
const startServer = async () => {
  try {
    // Connect to database first
    await connectDatabase();

    // Start the server
    const server = app.listen(PORT, () => {
      logger.info(`✅ Server is running on port ${PORT}`);
      console.log(`✅ Server is running on port ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/health`);
      console.log(`🔐 Auth API: http://localhost:${PORT}/api/v1/auth`);
    });

    // Graceful shutdown
    const gracefulShutdown = async () => {
      logger.info("Shutting down gracefully...");
      server.close(async () => {
        await disconnectDatabase();
        logger.info("HTTP server closed");
        process.exit(0);
      });
    };

    process.on("SIGTERM", gracefulShutdown);
    process.on("SIGINT", gracefulShutdown);
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
