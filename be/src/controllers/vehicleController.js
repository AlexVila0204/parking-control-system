const vehicleService = require("../services/vehicleService");
const {
  successResponse,
  errorResponse,
  createdResponse,
  notFoundResponse,
} = require("../utils/responseHandler");

class VehicleController {
  async getAllVehicles(req, res, next) {
    try {
      const { vehicle_type_id, search, limit } = req.query;

      const filters = {};
      if (vehicle_type_id) filters.vehicle_type_id = parseInt(vehicle_type_id);
      if (search) filters.search = search;
      if (limit) filters.limit = parseInt(limit);

      const vehicles = await vehicleService.getAllVehicles(filters);

      return successResponse(
        res,
        { vehicles, count: vehicles.length },
        "Vehículos obtenidos exitosamente"
      );
    } catch (error) {
      next(error);
    }
  }

  async getVehicleTypes(req, res, next) {
    try {
      const types = await vehicleService.getVehicleTypes();

      return successResponse(
        res,
        { types },
        "Tipos de vehículos obtenidos exitosamente"
      );
    } catch (error) {
      next(error);
    }
  }

  async getVehicleById(req, res, next) {
    try {
      const { id } = req.params;
      const vehicle = await vehicleService.getVehicleById(parseInt(id));

      return successResponse(
        res,
        { vehicle },
        "Vehículo obtenido exitosamente"
      );
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      next(error);
    }
  }

  async getVehicleByPlate(req, res, next) {
    try {
      const { plateNumber } = req.params;
      const vehicle = await vehicleService.getVehicleByPlate(plateNumber);

      return successResponse(res, { vehicle }, "Vehículo encontrado");
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      next(error);
    }
  }

  async createVehicle(req, res, next) {
    try {
      const vehicleData = req.body;

      if (!vehicleData.plateNumber || !vehicleData.vehicleTypeId) {
        return errorResponse(
          res,
          "Placa y tipo de vehículo son requeridos",
          400
        );
      }

      const vehicle = await vehicleService.createVehicle(vehicleData);

      return createdResponse(
        res,
        { vehicle },
        "Vehículo registrado exitosamente"
      );
    } catch (error) {
      if (
        error.message.includes("ya existe") ||
        error.message.includes("inválido")
      ) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }

  async updateVehicle(req, res, next) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const vehicle = await vehicleService.updateVehicle(parseInt(id), updates);

      return successResponse(
        res,
        { vehicle },
        "Vehículo actualizado exitosamente"
      );
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      if (
        error.message.includes("ya existe") ||
        error.message.includes("inválido")
      ) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }

  async deleteVehicle(req, res, next) {
    try {
      const { id } = req.params;

      await vehicleService.deleteVehicle(parseInt(id));

      return successResponse(res, null, "Vehículo eliminado exitosamente");
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      if (error.message.includes("No se puede eliminar")) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }
}

module.exports = new VehicleController();
