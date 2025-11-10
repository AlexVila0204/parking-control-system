const ParkingRecord = require('../models/ParkingRecord');
const Vehicle = require('../models/Vehicle');
const { calculateParkingCost } = require('../utils/calculation');

class ParkingService {
  async registerEntry(vehicleId, registeredBy, notes = null) {
    const vehicle = await Vehicle.findById(vehicleId);
    
    if (!vehicle) {
      throw new Error('Vehículo no encontrado');
    }

    const isParked = await ParkingRecord.isVehicleParked(vehicleId);
    
    if (isParked) {
      throw new Error('El vehículo ya tiene un registro activo en el estacionamiento');
    }

    const record = await ParkingRecord.create({
      vehicleId,
      registeredBy,
      notes
    });

    return await ParkingRecord.findById(record.id);
  }

  async registerExit(recordId, completedBy) {
    const record = await ParkingRecord.findById(recordId);
    
    if (!record) {
      throw new Error('Registro no encontrado');
    }

    if (record.status !== 'active') {
      throw new Error('El registro no está activo');
    }

    const entryTime = new Date(record.entry_time);
    const exitTime = new Date();
    const hourlyRate = parseFloat(record.hourly_rate);

    const { hoursCharged, totalAmount } = calculateParkingCost(
      entryTime,
      exitTime,
      hourlyRate
    );

    const completedRecord = await ParkingRecord.complete(recordId, {
      exitTime,
      hoursCharged,
      totalAmount,
      hourlyRate,
      completedBy
    });

    return await ParkingRecord.findById(completedRecord.id);
  }

  async getActiveVehicles() {
    return await ParkingRecord.findActive();
  }

  async getHistory(filters = {}) {
    return await ParkingRecord.findHistory(filters);
  }

  async getRecordById(id) {
    const record = await ParkingRecord.findById(id);
    
    if (!record) {
      throw new Error('Registro no encontrado');
    }

    return record;
  }

  async cancelRecord(recordId) {
    const record = await ParkingRecord.findById(recordId);
    
    if (!record) {
      throw new Error('Registro no encontrado');
    }

    if (record.status !== 'active') {
      throw new Error('Solo se pueden cancelar registros activos');
    }

    return await ParkingRecord.cancel(recordId);
  }

  async getDailyStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const records = await ParkingRecord.findHistory({
      startDate: today
    });

    const active = records.filter(r => r.status === 'active').length;
    const completed = records.filter(r => r.status === 'completed').length;
    const totalRevenue = records
      .filter(r => r.status === 'completed')
      .reduce((sum, r) => sum + parseFloat(r.total_amount || 0), 0);

    return {
      date: today,
      activeVehicles: active,
      completedToday: completed,
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      totalRecords: records.length
    };
  }


  async getVehicleHistory(vehicleId) {
    const vehicle = await Vehicle.findById(vehicleId);
    
    if (!vehicle) {
      throw new Error('Vehículo no encontrado');
    }

    return await ParkingRecord.findHistory({ vehicleId });
  }

  async checkVehicleStatus(plateNumber) {
    const vehicle = await Vehicle.findByPlate(plateNumber);
    
    if (!vehicle) {
      return {
        found: false,
        message: 'Vehículo no registrado'
      };
    }

    const activeRecord = await ParkingRecord.findActiveByVehicle(vehicle.id);
    
    if (!activeRecord) {
      return {
        found: true,
        isParked: false,
        vehicle,
        message: 'Vehículo no está en el estacionamiento'
      };
    }

    return {
      found: true,
      isParked: true,
      vehicle,
      record: activeRecord,
      message: 'Vehículo actualmente en el estacionamiento'
    };
  }
}

module.exports = new ParkingService();