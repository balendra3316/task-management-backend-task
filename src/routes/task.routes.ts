import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import * as taskController from "../controllers/task.controller";
import { validate } from "../middleware/validate.middleware";
import { taskSchemas } from "../validators/task.validator";

const router = Router();

// All task routes require authentication
router.use(authenticate);

// Task CRUD operations with validation
router.post("/", validate(taskSchemas.create), taskController.createTask);
router.get("/", validate(taskSchemas.query), taskController.getTasks);
router.get("/:id", taskController.getTaskById);
router.patch("/:id", validate(taskSchemas.update), taskController.updateTask);
router.delete("/:id", taskController.deleteTask);

// Toggle task status
router.patch("/:id/toggle", taskController.toggleTaskStatus);

export default router;
