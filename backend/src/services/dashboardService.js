import db from "../config/database.js";

export const getDashboardData = async (userId, role) => {
  const isAdmin = role === "admin";

  // Apply user filter only for employees
  const taskFilter = isAdmin ? "" : "WHERE t.assigned_to = ?";

  const taskParams = isAdmin ? [] : [userId];

  // 1. Dashboard statistics
  const [statistics] = await db.execute(
    `
    SELECT
      COUNT(t.id) AS totalTasks,

      COALESCE(SUM(
        CASE
          WHEN LOWER(s.name) = 'in progress' THEN 1
          ELSE 0
        END
      ), 0) AS inProgress,

      COALESCE(SUM(
        CASE
          WHEN LOWER(s.name) = 'completed' THEN 1
          ELSE 0
        END
      ), 0) AS completed,

      COALESCE(SUM(
        CASE
          WHEN t.deadline < CURDATE()
          AND LOWER(s.name) <> 'completed'
          THEN 1
          ELSE 0
        END
      ), 0) AS overdue

    FROM tasks t

    LEFT JOIN masters s
      ON s.id = t.status_id
      AND s.master_type = 'STATUS'

    ${taskFilter}
    `,
    taskParams,
  );

  // 2. Latest three tasks
  const [recentTasks] = await db.execute(
    `
    SELECT
      t.id,
      t.description,
      t.deadline,
      t.created_at AS createdAt,
      t.assigned_to AS assignedTo,

      CONCAT(u.first_name, ' ', u.last_name)
        AS employeeName,

      s.name AS status,
      p.name AS priority

    FROM tasks t

    LEFT JOIN users u
      ON u.id = t.assigned_to

    LEFT JOIN masters s
      ON s.id = t.status_id
      AND s.master_type = 'STATUS'

    LEFT JOIN masters p
      ON p.id = t.priority_id
      AND p.master_type = 'PRIORITY'

    ${taskFilter}

    ORDER BY t.created_at DESC, t.id DESC

    LIMIT 3
    `,
    taskParams,
  );

  // 3. Latest three activities
  const activityFilter = isAdmin ? "" : "WHERE t.assigned_to = ?";

  const activityParams = isAdmin ? [] : [userId, userId];

  const [recentActivities] = await db.execute(
    `
    SELECT *
    FROM (
      SELECT
        'STATUS_UPDATED' AS activityType,

        CONCAT(u.first_name, ' ', u.last_name)
          AS userName,

        t.id AS taskId,
        t.description AS taskDescription,

        CONCAT(
          'updated status from ',
          COALESCE(oldStatus.name, 'Unknown'),
          ' to ',
          COALESCE(newStatus.name, 'Unknown')
        ) AS activity,

        h.created_at AS createdAt

      FROM task_status_history h

      INNER JOIN tasks t
        ON t.id = h.task_id

      LEFT JOIN users u
        ON u.id = h.user_id

      LEFT JOIN masters oldStatus
        ON oldStatus.id = h.old_status_id
        AND oldStatus.master_type = 'STATUS'

      LEFT JOIN masters newStatus
        ON newStatus.id = h.new_status_id
        AND newStatus.master_type = 'STATUS'

      ${activityFilter}

      UNION ALL

      SELECT
        'COMMENT_ADDED' AS activityType,

        CONCAT(u.first_name, ' ', u.last_name)
          AS userName,

        t.id AS taskId,
        t.description AS taskDescription,

        c.comment AS activity,

        c.created_at AS createdAt

      FROM task_comments c

      INNER JOIN tasks t
        ON t.id = c.task_id

      LEFT JOIN users u
        ON u.id = c.user_id

      ${activityFilter}

    ) AS activities

    ORDER BY createdAt DESC

    LIMIT 3
    `,
    activityParams,
  );

  return {
    statistics: statistics[0],
    recentTasks,
    recentActivities,
  };
};
