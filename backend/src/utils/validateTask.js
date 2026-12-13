const AppError = require("../utils/AppError");
const {
  TASK_STATUSES,
  TASK_PRIORITIES,
  TASK_TYPES,
} = require("../models/Task");

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  priority: { priorityRank: -1, createdAt: -1 },
  dueDate: { dueDate: 1, priorityRank: -1, createdAt: -1 },
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function validateEnum(value, allowedValues, fieldName, errors) {
  if (typeof value !== "string" || !allowedValues.includes(value)) {
    errors[fieldName] =
      `${fieldName} must be one of: ${allowedValues.join(", ")}`;
    return null;
  }
  return value;
}

//Validates and normalizes incoming task creation or update payloads.

function buildTaskPayload(body, { isPartial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("Request body must be a JSON object", 400);
  }

  const payload = {};
  const errors = {};

  if (!isPartial || body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim().length === 0) {
      errors.title = "Task title is required";
    } else {
      const trimmedTitle = body.title.trim();
      if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
        errors.title = "Title must be between 3 and 120 characters";
      } else {
        payload.title = trimmedTitle;
      }
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string") {
      errors.description = "Description must be text";
    } else {
      const trimmedDesc = body.description.trim();
      if (trimmedDesc.length > 1000) {
        errors.description = "Description cannot exceed 1000 characters";
      } else {
        payload.description = trimmedDesc;
      }
    }
  }

  if (body.status !== undefined) {
    const validStatus = validateEnum(
      body.status,
      TASK_STATUSES,
      "status",
      errors,
    );
    if (validStatus) payload.status = validStatus;
  }

  if (body.priority !== undefined) {
    const validPriority = validateEnum(
      body.priority,
      TASK_PRIORITIES,
      "priority",
      errors,
    );
    if (validPriority) payload.priority = validPriority;
  }

  if (body.type !== undefined) {
    const validType = validateEnum(body.type, TASK_TYPES, "type", errors);
    if (validType) payload.type = validType;
  }

  if (body.assignee !== undefined) {
    if (typeof body.assignee !== "string") {
      errors.assignee = "Assignee must be text";
    } else {
      const trimmedAssignee = body.assignee.trim();
      if (trimmedAssignee.length > 60) {
        errors.assignee = "Assignee name cannot exceed 60 characters";
      } else {
        payload.assignee = trimmedAssignee || "Unassigned";
      }
    }
  }

  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === "") {
      payload.dueDate = null;
    } else {
      const parsedDate = new Date(body.dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        errors.dueDate = "Due date must be a valid date";
      } else {
        payload.dueDate = parsedDate;
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError("Validation failed", 400, errors);
  }

  if (isPartial && Object.keys(payload).length === 0) {
    throw new AppError("Provide at least one valid field to update", 400);
  }

  return payload;
}

//Builds a safe MongoDB filter query from Express query parameters.

function buildTaskFilter(query = {}) {
  const filter = {};

  if (query.status && query.status !== "All") {
    if (!TASK_STATUSES.includes(query.status)) {
      throw new AppError(`Invalid status filter: ${query.status}`, 400);
    }
    filter.status = query.status;
  }

  if (query.priority && query.priority !== "All") {
    if (!TASK_PRIORITIES.includes(query.priority)) {
      throw new AppError(`Invalid priority filter: ${query.priority}`, 400);
    }
    filter.priority = query.priority;
  }

  if (query.type && query.type !== "All") {
    if (!TASK_TYPES.includes(query.type)) {
      throw new AppError(`Invalid type filter: ${query.type}`, 400);
    }
    filter.type = query.type;
  }

  if (typeof query.search === "string" && query.search.trim().length > 0) {
    const safePattern = escapeRegex(query.search.trim());
    const regex = new RegExp(safePattern, "i");
    filter.$or = [
      { title: regex },
      { description: regex },
      { assignee: regex },
    ];
  }

  return filter;
}

function buildSortOption(sortKey = "newest") {
  return SORT_MAP[sortKey] || SORT_MAP.newest;
}

module.exports = {
  buildTaskPayload,
  buildTaskFilter,
  buildSortOption,
};
