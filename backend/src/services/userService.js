import db from "../config/database.js";
import bcrypt from "bcryptjs";

// ADD USER

export const addUser = async (userData) => {
  try {
    const {
      first_name,
      last_name,
      email,
      employee_code,
      mobile_number,
      role,
      password,
    } = userData;

    const query = `
      INSERT INTO users (
        first_name,
        last_name,
        email,
        employee_code,
        mobile_number,
        role,
        password
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(query, [
      first_name,
      last_name,
      email,
      employee_code,
      mobile_number,
      role,
      password,
    ]);

    return result;
  } catch (error) {
    console.error("ADD USER SERVICE ERROR:", error);
    throw error;
  }
};

// EDIT USER
export const updateUser = async (id, userData) => {
  const {
    first_name,
    last_name,
    email,
    employee_code,
    mobile_number,
    role,
    password,
  } = userData;

  // const password_ = await bcrypt.hash(password, 10);

  const query = `
    UPDATE users
    SET
      first_name = ?,
      last_name = ?,
      email = ?,
      employee_code = ?,
      mobile_number = ?,
      role = ?,
      password = ?
    WHERE id = ?
  `;

  const [result] = await db.execute(query, [
    first_name,
    last_name,
    email,
    employee_code,
    mobile_number,
    role,
    password,
    id,
  ]);

  return result;
};

export const getAllUsersService = async () => {
  const [rows] = await db.execute(
    `SELECT
      id,
      first_name,
      last_name,
      email,
      employee_code,
      mobile_number,
      role,
      password
   FROM users
   WHERE is_active = 1
   ORDER BY id DESC`,
  );

  return rows;
};

export const deleteUser = async (id) => {
  const [result] = await db.execute(
    "UPDATE users SET is_active = 0 WHERE id = ?",
    [id],
  );
  return result.affectedRows;
};
