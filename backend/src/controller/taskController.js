import * as taskService from "../services/taskService.js";

export const getTasks = async (req, res) => {
  try {
    const {
      search = "",
      siteCustomerId = "",
      employeeId = "",
      statusId = "",
      page = 1,
      limit = 15,
      userId,
      role,
    } = req.query;

    const result = await taskService.getAllTasks({
      search,
      siteCustomerId,
      employeeId,
      statusId,
      userId,
      role,
      page: Number(page),
      limit: Number(limit),
    });

    return res.status(200).json({
      success: true,
      data: result.tasks,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get tasks error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
    });
  }
};

export const addTask = async (req, res) => {
  try {
    const {
      siteCustomerId,
      assignedTo,
      description,
      deadline,
      priorityId,
      statusId,
      userId,
    } = req.body;

    if (
      !siteCustomerId ||
      !assignedTo ||
      !description?.trim() ||
      !deadline ||
      !priorityId ||
      !userId
    ) {
      return res.status(400).json({
        success: false,
        message: "All required task fields must be provided",
      });
    }

    const taskId = await taskService.createTask({
      siteCustomerId,
      assignedTo,
      description: description.trim(),
      deadline,
      priorityId,
      statusId: statusId ? Number(statusId) : null,
      createdBy: userId,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: { id: taskId },
    });
  } catch (error) {
    console.error("Create task error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
};

export const editTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const updated = await taskService.updateTask(id, req.body);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
    });
  } catch (error) {
    console.error("Update task error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update task",
    });
  }
};

export const removeTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const deleted = await taskService.deleteTask(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete task",
    });
  }
};

export const getTaskComments = async (req, res) => {
  try {
    const { taskId } = req.params;

    if (!Number.isInteger(Number(taskId)) || Number(taskId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const comments = await taskService.getTaskComments(taskId);

    return res.status(200).json({
      success: true,
      data: comments,
    });
  } catch (error) {
    console.error("Get Task Comments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch task comments",
    });
  }
};

export const addTaskComment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { comment, userId } = req.body;

    if (!Number.isInteger(Number(taskId)) || Number(taskId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    if (typeof comment !== "string" || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment is required",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    const newComment = await taskService.addTaskComment(
      taskId,
      userId,
      comment.trim(),
    );

    if (!newComment) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: newComment,
    });
  } catch (error) {
    console.error("Add Task Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add task comment",
    });
  }
};
