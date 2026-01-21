import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as authService from "../services/auth.service";
import {
  HTTP_STATUS,
  COOKIE_OPTIONS,
  ACCESS_TOKEN_COOKIE_OPTIONS,
} from "../config/constants";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../middleware/error.middleware";
import prisma from "../config/database";
import { logger } from "../utils/logger";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  logger.info(`Registration attempt for email: ${email}`);

  const user = await authService.registerUser(req.body);

  logger.info(`User registered successfully: ${email}`);

  return res
    .status(HTTP_STATUS.CREATED)
    .json(
      new ApiResponse(HTTP_STATUS.CREATED, user, "User registered successfully")
    );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  logger.info(`Login attempt for email: ${email}`);

  // 1. Find user
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    logger.warn(`Login failed - user not found: ${email}`);
    throw new ApiError(401, "Invalid credentials");
  }

  // 2. Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    logger.warn(`Login failed - invalid password: ${email}`);
    throw new ApiError(401, "Invalid credentials");
  }

  logger.info(`Password verified for user: ${email}`);

  // 3. Generate Tokens
  const tokens = authService.generateTokens(user.id);

  // 4. Store refresh token in DB
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: tokens.refreshToken },
  });

  // 5. Set both tokens in HTTP-only cookies
  res.cookie("accessToken", tokens.accessToken, ACCESS_TOKEN_COOKIE_OPTIONS);
  res.cookie("refreshToken", tokens.refreshToken, COOKIE_OPTIONS);

  logger.info(`User logged in successfully: ${email}`);

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        { message: "Tokens set in cookies" },
        "Login successful"
      )
    );
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;

  if (!refreshToken) {
    throw new ApiError(401, "Refresh token not found");
  }

  try {
    // 1. Verify token signature
    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET!
    ) as { userId: string };

    // 2. Check if user exists and token matches
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user) {
      throw new ApiError(401, "User not found");
    }

    if (user.refreshToken !== refreshToken) {
      throw new ApiError(401, "Invalid refresh token");
    }

    // 3. Generate new tokens
    const tokens = authService.generateTokens(user.id);

    // 4. Update refresh token in DB
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    // 5. Set cookies
    res.cookie("accessToken", tokens.accessToken, ACCESS_TOKEN_COOKIE_OPTIONS);
    res.cookie("refreshToken", tokens.refreshToken, COOKIE_OPTIONS);

    return res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(
          HTTP_STATUS.OK,
          { message: "Tokens refreshed in cookies" },
          "Token refreshed"
        )
      );
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, "Invalid or expired refresh token");
  }
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  // Clear both tokens from cookies
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");

  // TODO: Remove refresh token from database

  logger.info("User logged out successfully");

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, "Logged out successfully"));
});

export const getCurrentUser = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(HTTP_STATUS.OK, user, "User retrieved successfully")
      );
  }
);
