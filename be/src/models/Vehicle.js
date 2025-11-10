const { query } = require("../config/database");

class Vehicle {
  static async findById(id) {
    const result = await query(
      `SELECT v.*, vt.name as vehicle_type_name, vt.hourly_rate, vt.is_exempt
       FROM vehicles v
       JOIN vehicle_types vt ON v.vehicle_type_id = vt.id
       WHERE v.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async findByPlate(plateNumber) {
    const result = await query(
      `SELECT v.*, vt.name as vehicle_type_name, vt.hourly_rate, vt.is_exempt
       FROM vehicles v
       JOIN vehicle_types vt ON v.vehicle_type_id = vt.id
       WHERE v.plate_number = $1`,
      [plateNumber.toUpperCase()]
    );
    return result.rows[0];
  }

  static async findAll(filters = {}) {
    let queryText = `
      SELECT v.*, vt.name as vehicle_type_name, vt.hourly_rate
      FROM vehicles v
      JOIN vehicle_types vt ON v.vehicle_type_id = vt.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (filters.vehicle_type_id) {
      queryText += ` AND v.vehicle_type_id = $${paramCount}`;
      params.push(filters.vehicle_type_id);
      paramCount++;
    }

    if (filters.search) {
      queryText += ` AND (v.plate_number ILIKE $${paramCount} OR v.owner_name ILIKE $${paramCount})`;
      params.push(`%${filters.search}%`);
      paramCount++;
    }

    queryText += " ORDER BY v.created_at DESC";

    if (filters.limit) {
      queryText += ` LIMIT $${paramCount}`;
      params.push(filters.limit);
    }

    const result = await query(queryText, params);
    return result.rows;
  }
  static async create(vehicleData) {
    const { plateNumber, vehicleTypeId, ownerName, ownerPhone, notes } =
      vehicleData;

    const result = await query(
      `INSERT INTO vehicles (plate_number, vehicle_type_id, owner_name, owner_phone, notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [plateNumber.toUpperCase(), vehicleTypeId, ownerName, ownerPhone, notes]
    );

    return result.rows[0];
  }

  static async update(id, updates) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    if (updates.plateNumber) {
      fields.push(`plate_number = $${paramCount}`);
      values.push(updates.plateNumber.toUpperCase());
      paramCount++;
    }

    if (updates.vehicleTypeId) {
      fields.push(`vehicle_type_id = $${paramCount}`);
      values.push(updates.vehicleTypeId);
      paramCount++;
    }

    if (updates.ownerName !== undefined) {
      fields.push(`owner_name = $${paramCount}`);
      values.push(updates.ownerName);
      paramCount++;
    }

    if (updates.ownerPhone !== undefined) {
      fields.push(`owner_phone = $${paramCount}`);
      values.push(updates.ownerPhone);
      paramCount++;
    }

    if (updates.notes !== undefined) {
      fields.push(`notes = $${paramCount}`);
      values.push(updates.notes);
      paramCount++;
    }

    if (fields.length === 0) {
      throw new Error("No hay campos para actualizar");
    }

    values.push(id);

    const result = await query(
      `UPDATE vehicles 
       SET ${fields.join(", ")}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  static async delete(id) {
    const result = await query(
      "DELETE FROM vehicles WHERE id = $1 RETURNING id",
      [id]
    );
    return result.rows[0];
  }

  static async getVehicleTypes() {
    const result = await query("SELECT * FROM vehicle_types ORDER BY name");
    return result.rows;
  }
}

module.exports = Vehicle;
