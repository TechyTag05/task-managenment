import db from "../config/database.js";
import bcrypt from "bcryptjs";

export const getAllMastersService = async (type) => {
  const [rows] = await db.execute(
    `SELECT id, master_type, name, is_active
     FROM masters
     WHERE master_type = ?
     ORDER BY id DESC`,
    [type],
  );

  return rows;
};

export const createMasterService = async (type, name) => {
  const [result] = await db.execute(
    `INSERT INTO masters (master_type, name)
     VALUES (?, ?)`,
    [type, name],
  );

  return result.insertId;
};

export const updateMasterService = async (id, name, type) => {
  const [result] = await db.execute(
    `UPDATE masters
     SET name = ?
     WHERE id = ? AND master_type = ?`,
    [name, id, type],
  );

  return result.affectedRows;
};

export const deleteMasterService = async (id, type) => {
  const [result] = await db.execute(
    `DELETE FROM masters
     WHERE id = ? AND master_type = ?`,
    [id, type],
  );

  return result.affectedRows;
};
