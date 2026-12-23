import db from "../config/database.js";

export const getAllTasks = async (filters = {}) => {
  const {
    search = "",
    siteCustomerId = "",
    employeeId = "",
    statusId = "",
    userId,
    role,
    page = 1,
    limit = 15,
  } = filters;

  const isAdmin = role?.toLowerCase() === "admin";

  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(limit) || 15));
  const offset = (currentPage - 1) * pageSize;

  let whereQuery = ` WHERE 1 = 1 `;
  const values = [];

  // ROLE-BASED FILTER
  if (!isAdmin) {
    whereQuery += ` AND t.assigned_to = ?`;
    values.push(userId);
  }

  // GLOBAL SEARCH
  if (search.trim()) {
    whereQuery += `
      AND (
        t.description LIKE ?
        OR u.first_name LIKE ?
        OR u.last_name LIKE ?
        OR m.name LIKE ?
      )
    `;

    const searchValue = `%${search.trim()}%`;
    values.push(searchValue, searchValue, searchValue, searchValue);
  }

  // SITE / CUSTOMER FILTER
  if (siteCustomerId) {
    whereQuery += ` AND t.site_customer_id = ?`;
    values.push(Number(siteCustomerId));
  }

  // EMPLOYEE FILTER
  if (isAdmin && employeeId) {
    whereQuery += ` AND t.assigned_to = ?`;
    values.push(Number(employeeId));
  }

  // STATUS FILTER
  if (statusId) {
    whereQuery += ` AND t.status_id = ?`;
    values.push(Number(statusId));
  }

  // TOTAL MATCHING RECORDS
  const countQuery = `
    SELECT COUNT(*) AS total
    FROM tasks t
    LEFT JOIN users u ON u.id = t.assigned_to
    LEFT JOIN masters m ON m.id = t.site_customer_id
    ${whereQuery}
  `;

  const [countRows] = await db.execute(countQuery, values);

  const totalRecords = Number(countRows[0].total);

  // FETCH PAGINATED TASKS
  const tasksQuery = `
    SELECT
      t.id,
      t.site_customer_id AS siteCustomerId,
      t.assigned_to AS assignedTo,
      t.description,
      t.deadline,
      t.priority_id AS priorityId,
      t.status_id AS statusId,
      t.created_by AS createdBy,
      t.created_at AS createdAt,
      t.updated_at AS updatedAt,
      u.email AS assignedEmail,

      (
        SELECT COUNT(*)
        FROM task_comments tc
        WHERE tc.task_id = t.id
      ) AS commentCount

    FROM tasks t
    LEFT JOIN users u ON u.id = t.assigned_to
    LEFT JOIN masters m ON m.id = t.site_customer_id

    ${whereQuery}

    ORDER BY t.id DESC
    LIMIT ${pageSize} OFFSET ${offset}
  `;

  const [rows] = await db.execute(tasksQuery, values);

  console.log({
    currentPage,
    pageSize,
    offset,
    types: {
      pageSize: typeof pageSize,
      offset: typeof offset,
    },
  });

  return {
    tasks: rows,
    pagination: {
      currentPage,
      pageSize,
      totalRecords,
      totalPages: Math.ceil(totalRecords / pageSize),
    },
  };
};

export const createTask = async (data) => {
  const {
    siteCustomerId,
    assignedTo,
    description,
    deadline,
    priorityId,
    statusId = null,
    createdBy,
  } = data;

  const [result] = await db.execute(
    `INSERT INTO tasks
      (
        site_customer_id,
        assigned_to,
        description,
        deadline,
        priority_id,
        status_id,
        created_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      siteCustomerId,
      assignedTo,
      description,
      deadline,
      priorityId,
      statusId,
      createdBy,
    ],
  );

  return result.insertId;
};

export const updateTask = async (id, data) => {
  const { siteId, employeeId, description, deadline, priorityId, statusId } =
    data;

  const [result] = await db.execute(
    `UPDATE tasks SET
      site_customer_id = ?,
      assigned_to = ?,
      description = ?,
      deadline = ?,
      priority_id = ?,
      status_id = ?,
      updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [siteId, employeeId, description, deadline, priorityId, statusId, id],
  );

  return result.affectedRows;
};

export const deleteTask = async (id) => {
  const [result] = await db.execute("DELETE FROM tasks WHERE id = ?", [id]);

  return result.affectedRows;
};

export const getTaskComments = async (taskId) => {
  const [rows] = await db.execute(
    `SELECT
      tc.id,
      tc.task_id AS taskId,
      tc.user_id AS userId,
      CONCAT(u.first_name, ' ', u.last_name) AS userName,
      tc.comment,
      tc.created_at AS createdAt
    FROM task_comments tc
    INNER JOIN users u ON u.id = tc.user_id
    WHERE tc.task_id = ?
    ORDER BY tc.created_at ASC`,
    [taskId],
  );

  return rows;
};

export const addTaskComment = async (taskId, userId, comment) => {
  // Check whether task exists
  const [taskRows] = await db.execute("SELECT id FROM tasks WHERE id = ?", [
    taskId,
  ]);

  if (taskRows.length === 0) {
    return null;
  }

  const [result] = await db.execute(
    `INSERT INTO task_comments
      (task_id, user_id, comment)
    VALUES (?, ?, ?)`,
    [taskId, userId, comment],
  );

  const [rows] = await db.execute(
    `SELECT
      tc.id,
      tc.task_id AS taskId,
      tc.user_id AS userId,
      CONCAT(u.first_name, ' ', u.last_name) AS userName,
      tc.comment,
      tc.created_at AS createdAt
    FROM task_comments tc
    INNER JOIN users u ON u.id = tc.user_id
    WHERE tc.id = ?`,
    [result.insertId],
  );

  return rows[0];
};
