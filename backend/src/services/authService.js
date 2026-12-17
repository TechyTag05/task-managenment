import db from "../config/database.js";

export const loginService = async (email, password) => {
  const [users] = await db.execute(
    `SELECT
      id,
      email,
      password,
      role,
      first_name,
      last_name,
      mobile_number
    FROM users
    WHERE BINARY email = BINARY ?
      AND BINARY password = BINARY ?
    LIMIT 1`,
    [email, password],
  );

  if (users.length === 0) {
    throw new Error("Invalid email or password");
  }

  const { password: _, ...userData } = users[0];

  return userData;
};
