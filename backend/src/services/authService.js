import db from "../config/database.js";

export const loginService = async (employee_code, password) => {
  const [users] = await db.execute(
    `SELECT
      id,
      email,
      employee_code,
      password,
      role,
      first_name,
      last_name,
      mobile_number
    FROM users
    WHERE BINARY employee_code = BINARY ?
      AND BINARY password = BINARY ?
    LIMIT 1`,
    [employee_code, password],
  );

  if (users.length === 0) {
    throw new Error("Invalid employee code or password");
  }

  const { password: _, ...userData } = users[0];

  return userData;
};
