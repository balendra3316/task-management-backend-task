import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "./error.middleware";
import prisma from "../config/database";
import { logger } from "../utils/logger";

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        name: string;
      };
    }
  }
}

interface JwtPayload {
  userId: string;
}

export const authenticate = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    // 1. Get token from cookie (primary) or Authorization header (fallback)
    let token = req.cookies.accessToken;

    // Fallback to Authorization header if cookie not present
    if (!token) {
      const authHeader = req.headers.authorization;
      token =
        authHeader && authHeader.startsWith("Bearer ")
          ? authHeader.substring(7)
          : null;
    }

    if (!token) {
      logger.warn("Access attempt without token");
      throw new ApiError(401, "Access token is required");
    }

    try {
      // 2. Verify token
      const decoded = jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET!
      ) as JwtPayload;

      // 3. Get user from database
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          name: true,
        },
      });

      if (!user) {
        logger.warn(`Token valid but user not found: ${decoded.userId}`);
        throw new ApiError(401, "User not found");
      }

      // 4. Attach user to request object
      req.user = {
        userId: user.id,
        email: user.email,
        name: user.name,
      };

      logger.info(`User authenticated: ${user.email}`);
      next();
    } catch (error: any) {
      if (error.name === "JsonWebTokenError") {
        logger.error("Invalid token provided");
        throw new ApiError(401, "Invalid token");
      }
      if (error.name === "TokenExpiredError") {
        logger.warn("Expired token used");
        throw new ApiError(401, "Token expired");
      }
      throw error;
    }
  }
);
