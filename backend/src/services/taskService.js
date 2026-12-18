import db from "../config/database.js";

export const getAllTasks = async (filters = {}) => {
  const { search = "", priorityId = "", statusId = "", email = "" } = filters;

  let query = `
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

    LEFT JOIN users u
      ON u.id = t.assigned_to

    WHERE 1 = 1
  `;

  const values = [];

  // GLOBAL SEARCH
  if (search.trim()) {
    query += `
      AND (
        t.description LIKE ?
        OR u.first_name LIKE ?
        OR u.last_name LIKE ?
        OR u.email LIKE ?
      )
    `;

    const searchValue = `%${search.trim()}%`;

    values.push(searchValue, searchValue, searchValue, searchValue);
  }

  // PRIORITY FILTER
  if (priorityId) {
    query += ` AND t.priority_id = ?`;
    values.push(Number(priorityId));
  }

  // STATUS FILTER
  if (statusId) {
    query += ` AND t.status_id = ?`;
    values.push(Number(statusId));
  }

  // EMPLOYEE EMAIL FILTER
  if (email.trim()) {
    query += ` AND u.email LIKE ?`;
    values.push(`%${email.trim()}%`);
  }

  query += ` ORDER BY t.id DESC`;

  const [rows] = await db.execute(query, values);

  return rows;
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
