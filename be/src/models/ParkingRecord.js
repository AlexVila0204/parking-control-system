const { query } = require("../config/database");

class ParkingRecord {
  static async findById(id) {
    const result = await query(
      `SELECT pr.*, 
              v.plate_number, v.owner_name,
              vt.name as vehicle_type, vt.hourly_rate, vt.is_exempt,
              u1.username as registered_by_username,
              u2.username as completed_by_username
       FROM parking_records pr
       JOIN vehicles v ON pr.vehicle_id = v.id
       JOIN vehicle_types vt ON v.vehicle_type_id = vt.id
       JOIN users u1 ON pr.registered_by = u1.id
       LEFT JOIN users u2 ON pr.completed_by = u2.id
       WHERE pr.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async findActive() {
    const result = await query(
      `SELECT * FROM active_parking_view ORDER BY entry_time DESC`
    );
    return result.rows;
  }

  static async isVehicleParked(vehicleId) {
    const result = await query(
      "SELECT check_vehicle_already_parked($1) as is_parked",
      [vehicleId]
    );
    return result.rows[0].is_parked;
  }

  static async findActiveByVehicle(vehicleId) {
    const result = await query(
      `SELECT * FROM parking_records 
       WHERE vehicle_id = $1 AND status = 'active'
       ORDER BY entry_time DESC
       LIMIT 1`,
      [vehicleId]
    );
    return result.rows[0];
  }
  static async create(recordData) {
    const { vehicleId, registeredBy, notes } = recordData;

    const result = await query(
      `INSERT INTO parking_records (vehicle_id, registered_by, notes, status)
       VALUES ($1, $2, $3, 'active')
       RETURNING *`,
      [vehicleId, registeredBy, notes]
    );

    return result.rows[0];
  }

  static async complete(id, completionData) {
    const { exitTime, hoursCharged, totalAmount, hourlyRate, completedBy } =
      completionData;

    const result = await query(
      `UPDATE parking_records
       SET exit_time = $1,
           hours_charged = $2,
           total_amount = $3,
           hourly_rate = $4,
           completed_by = $5,
           status = 'completed'
       WHERE id = $6
       RETURNING *`,
      [exitTime, hoursCharged, totalAmount, hourlyRate, completedBy, id]
    );

    return result.rows[0];
  }

  static async findHistory(filters = {}) {
    let queryText = `SELECT * FROM parking_history_view WHERE 1=1`;
    const params = [];
    let paramCount = 1;

    if (filters.status) {
      queryText += ` AND status = $${paramCount}`;
      params.push(filters.status);
      paramCount++;
    }

    if (filters.vehicleId) {
      queryText += ` AND id = $${paramCount}`;
      params.push(filters.vehicleId);
      paramCount++;
    }

    if (filters.startDate) {
      queryText += ` AND entry_time >= $${paramCount}`;
      params.push(filters.startDate);
      paramCount++;
    }

    if (filters.endDate) {
      queryText += ` AND entry_time <= $${paramCount}`;
      params.push(filters.endDate);
      paramCount++;
    }

    queryText += " ORDER BY created_at DESC";

    if (filters.limit) {
      queryText += ` LIMIT $${paramCount}`;
      params.push(filters.limit);
    }

    const result = await query(queryText, params);
    return result.rows;
  }

  static async cancel(id) {
    const result = await query(
      `UPDATE parking_records
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [id]
    );
    return result.rows[0];
  }
}

module.exports = ParkingRecord;
