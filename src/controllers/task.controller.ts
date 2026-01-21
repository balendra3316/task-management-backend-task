import { Request, Response } from "express";
import { asyncHandler } from "../middleware/error.middleware";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { HTTP_STATUS } from "../config/constants";
import prisma from "../config/database";
import { logger } from "../utils/logger";

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const { title, description, status } = req.body;
  const userId = req.user!.userId;

  logger.info(`Creating task for user: ${req.user!.email}`);

  const task = await prisma.task.create({
    data: {
      title,
      description,
      status: status || "PENDING",
      userId,
    },
  });

  logger.info(`Task created successfully: ${task.id}`);

  return res
    .status(HTTP_STATUS.CREATED)
    .json(
      new ApiResponse(HTTP_STATUS.CREATED, task, "Task created successfully")
    );
});

export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId;

  // Pagination parameters
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  // Filtering by status
  const status = req.query.status as string | undefined;

  // Searching by title
  const search = req.query.search as string | undefined;

  logger.info(
    `Fetching tasks for user: ${
      req.user!.email
    }, page: ${page}, limit: ${limit}, status: ${status || "all"}, search: ${
      search || "none"
    }`
  );

  // Build where clause
  const where: any = { userId };

  if (status) {
    where.status = status;
  }

  if (search) {
    where.title = {
      contains: search,
      mode: "insensitive", // Case-insensitive search
    };
  }

  // Get total count for pagination metadata
  const totalTasks = await prisma.task.count({ where });

  // Get paginated tasks
  const tasks = await prisma.task.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip,
    take: limit,
  });

  const totalPages = Math.ceil(totalTasks / limit);

  logger.info(`Retrieved ${tasks.length} tasks out of ${totalTasks} total`);

  return res.status(HTTP_STATUS.OK).json(
    new ApiResponse(
      HTTP_STATUS.OK,
      {
        tasks,
        pagination: {
          currentPage: page,
          totalPages,
          totalTasks,
          limit,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
      "Tasks retrieved successfully"
    )
  );
});

export const getTaskById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.userId;

  logger.info(`Fetching task: ${id} for user: ${req.user!.email}`);

  const task = await prisma.task.findFirst({
    where: {
      id,
      userId, // Ensure user can only access their own tasks
    },
  });

  if (!task) {
    logger.warn(`Task not found: ${id}`);
    throw new ApiError(404, "Task not found");
  }

  logger.info(`Task retrieved: ${id}`);

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, task, "Task retrieved successfully"));
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.userId;
  const { title, description, status } = req.body;

  logger.info(`Updating task: ${id} for user: ${req.user!.email}`);

  // Check if task exists and belongs to user
  const existingTask = await prisma.task.findFirst({
    where: { id, userId },
  });

  if (!existingTask) {
    logger.warn(`Task not found for update: ${id}`);
    throw new ApiError(404, "Task not found");
  }

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(status && { status }),
    },
  });

  logger.info(`Task updated successfully: ${id}`);

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, task, "Task updated successfully"));
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.userId;

  logger.info(`Deleting task: ${id} for user: ${req.user!.email}`);

  // Check if task exists and belongs to user
  const existingTask = await prisma.task.findFirst({
    where: { id, userId },
  });

  if (!existingTask) {
    logger.warn(`Task not found for deletion: ${id}`);
    throw new ApiError(404, "Task not found");
  }

  await prisma.task.delete({
    where: { id },
  });

  logger.info(`Task deleted successfully: ${id}`);

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, "Task deleted successfully"));
});

export const toggleTaskStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = req.user!.userId;

    logger.info(`Toggling task status: ${id} for user: ${req.user!.email}`);

    // Check if task exists and belongs to user
    const existingTask = await prisma.task.findFirst({
      where: { id, userId },
    });

    if (!existingTask) {
      logger.warn(`Task not found for toggle: ${id}`);
      throw new ApiError(404, "Task not found");
    }

    // Toggle logic: PENDING -> IN_PROGRESS -> COMPLETED -> PENDING
    let newStatus: string;
    switch (existingTask.status) {
      case "PENDING":
        newStatus = "IN_PROGRESS";
        break;
      case "IN_PROGRESS":
        newStatus = "COMPLETED";
        break;
      case "COMPLETED":
        newStatus = "PENDING";
        break;
      default:
        newStatus = "PENDING";
    }

    const task = await prisma.task.update({
      where: { id },
      data: { status: newStatus },
    });

    logger.info(
      `Task status toggled: ${id} from ${existingTask.status} to ${newStatus}`
    );

    return res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(
          HTTP_STATUS.OK,
          task,
          `Task status updated to ${newStatus}`
        )
      );
  }
);
