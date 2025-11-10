const Vehicle = require("../models/Vehicle");

class VehicleService {
  async getAllVehicles(filters = {}) {
    return await Vehicle.findAll(filters);
  }


  async getVehicleById(id) {
    const vehicle = await Vehicle.findById(id);

    if (!vehicle) {
      throw new Error("Vehículo no encontrado");
    }

    return vehicle;
  }

  async getVehicleByPlate(plateNumber) {
    const vehicle = await Vehicle.findByPlate(plateNumber);

    if (!vehicle) {
      throw new Error("Vehículo no encontrado");
    }

    return vehicle;
  }
  async createVehicle(vehicleData) {
    const { plateNumber, vehicleTypeId } = vehicleData;

    if (!plateNumber || plateNumber.trim().length === 0) {
      throw new Error("El número de placa es requerido");
    }

    const plateRegex = /^[A-Z0-9-]+$/;
    if (!plateRegex.test(plateNumber.toUpperCase())) {
      throw new Error("Formato de placa inválido. Solo letras, números");
    }

    const existing = await Vehicle.findByPlate(plateNumber);
    if (existing) {
      throw new Error("Ya existe un vehículo con esta placa");
    }

    const types = await Vehicle.getVehicleTypes();
    const validType = types.find((t) => t.id === vehicleTypeId);

    if (!validType) {
      throw new Error("Tipo de vehículo inválido");
    }

    return await Vehicle.create(vehicleData);
  }

  async updateVehicle(id, updates) {
    const vehicle = await Vehicle.findById(id);

    if (!vehicle) {
      throw new Error("Vehículo no encontrado");
    }

    if (updates.plateNumber && updates.plateNumber !== vehicle.plate_number) {
      const existing = await Vehicle.findByPlate(updates.plateNumber);
      if (existing) {
        throw new Error("Ya existe un vehículo con esta placa");
      }
    }

    if (updates.vehicleTypeId) {
      const types = await Vehicle.getVehicleTypes();
      const validType = types.find((t) => t.id === updates.vehicleTypeId);

      if (!validType) {
        throw new Error("Tipo de vehículo inválido");
      }
    }

    return await Vehicle.update(id, updates);
  }

  async deleteVehicle(id) {
    const vehicle = await Vehicle.findById(id);

    if (!vehicle) {
      throw new Error("Vehículo no encontrado");
    }

    const ParkingRecord = require("../models/ParkingRecord");
    const activeRecord = await ParkingRecord.findActiveByVehicle(id);

    if (activeRecord) {
      throw new Error(
        "No se puede eliminar un vehículo con registro activo en el estacionamiento"
      );
    }

    return await Vehicle.delete(id);
  }

  async getVehicleTypes() {
    return await Vehicle.getVehicleTypes();
  }

  async searchVehicles(searchTerm) {
    return await Vehicle.findAll({ search: searchTerm });
  }
}

module.exports = new VehicleService();
