import { PrismaClient } from "@prisma/client";
import { logger } from "../utils/logger";

const prisma = new PrismaClient({
  log: ["error", "warn"],
});

export const connectDatabase = async () => {
  try {
    await prisma.$connect();
    logger.info("✅ Database connected successfully");
    console.log("✅ Database connected successfully");
  } catch (error) {
    logger.error("❌ Database connection failed:", error);
    console.error("❌ Database connection failed:", error);
    process.exit(1);
  }
};

export const disconnectDatabase = async () => {
  try {
    await prisma.$disconnect();
    logger.info("Database disconnected");
  } catch (error) {
    logger.error("Error disconnecting database:", error);
  }
};

export default prisma;
