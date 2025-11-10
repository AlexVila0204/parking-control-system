const { query } = require("../config/database");
const bcrypt = require("bcryptjs");

class User {
  static async findById(id) {
    const result = await query(
      "SELECT id, username, email, role, is_active, created_at FROM users WHERE id = $1",
      [id]
    );
    return result.rows[0];
  }

  static async findByUsername(username) {
    const result = await query("SELECT * FROM users WHERE username = $1", [
      username,
    ]);
    return result.rows[0];
  }

  static async findByEmail(email) {
    const result = await query("SELECT * FROM users WHERE email = $1", [email]);
    return result.rows[0];
  }

  static async findAll(filters = {}) {
    let queryText = `
      SELECT id, username, email, role, is_active, created_at, updated_at
      FROM users
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (filters.role) {
      queryText += ` AND role = $${paramCount}`;
      params.push(filters.role);
      paramCount++;
    }

    if (filters.is_active !== undefined) {
      queryText += ` AND is_active = $${paramCount}`;
      params.push(filters.is_active);
      paramCount++;
    }

    queryText += " ORDER BY created_at DESC";

    const result = await query(queryText, params);
    return result.rows;
  }

  static async create(userData) {
    const { username, email, password, role, created_by } = userData;

    const password_hash = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO users (username, email, password_hash, role, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, username, email, role, is_active, created_at`,
      [username, email, password_hash, role, created_by]
    );

    return result.rows[0];
  }

  static async update(id, updates) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    if (updates.username) {
      fields.push(`username = $${paramCount}`);
      values.push(updates.username);
      paramCount++;
    }

    if (updates.email) {
      fields.push(`email = $${paramCount}`);
      values.push(updates.email);
      paramCount++;
    }

    if (updates.password) {
      const password_hash = await bcrypt.hash(updates.password, 10);
      fields.push(`password_hash = $${paramCount}`);
      values.push(password_hash);
      paramCount++;
    }

    if (updates.role) {
      fields.push(`role = $${paramCount}`);
      values.push(updates.role);
      paramCount++;
    }

    if (updates.is_active !== undefined) {
      fields.push(`is_active = $${paramCount}`);
      values.push(updates.is_active);
      paramCount++;
    }

    if (fields.length === 0) {
      throw new Error("No hay campos para actualizar");
    }

    values.push(id);

    const result = await query(
      `UPDATE users 
       SET ${fields.join(", ")}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramCount}
       RETURNING id, username, email, role, is_active, updated_at`,
      values
    );

    return result.rows[0];
  }

  static async delete(id) {
    const result = await query(
      "UPDATE users SET is_active = false WHERE id = $1 RETURNING id",
      [id]
    );
    return result.rows[0];
  }

  static async hardDelete(id) {
    const result = await query("DELETE FROM users WHERE id = $1 RETURNING id", [
      id,
    ]);
    return result.rows[0];
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static async toggleActive(id, isActive) {
    const result = await query(
      "UPDATE users SET is_active = $1 WHERE id = $2 RETURNING id, username, is_active",
      [isActive, id]
    );
    return result.rows[0];
  }
}

module.exports = User;
