const parkingService = require("../services/parkingService");
const {
  successResponse,
  errorResponse,
  createdResponse,
  notFoundResponse,
} = require("../utils/responseHandler");

class ParkingController {
  async registerEntry(req, res, next) {
    try {
      const { vehicleId, notes } = req.body;
      const registeredBy = req.user.id;

      if (!vehicleId) {
        return errorResponse(res, "El ID del vehículo es requerido", 400);
      }

      const record = await parkingService.registerEntry(
        vehicleId,
        registeredBy,
        notes
      );

      return createdResponse(
        res,
        { record },
        "Entrada registrada exitosamente"
      );
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      if (error.message.includes("ya tiene un registro activo")) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }

  async registerExit(req, res, next) {
    try {
      const { id } = req.params;
      const completedBy = req.user.id;

      const record = await parkingService.registerExit(
        parseInt(id),
        completedBy
      );

      return successResponse(res, { record }, "Salida registrada exitosamente");
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      if (error.message.includes("no está activo")) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }

  async getActiveVehicles(req, res, next) {
    try {
      const records = await parkingService.getActiveVehicles();

      return successResponse(
        res,
        { records, count: records.length },
        "Vehículos activos obtenidos"
      );
    } catch (error) {
      next(error);
    }
  }

  async getHistory(req, res, next) {
    try {
      const { status, vehicleId, startDate, endDate, limit } = req.query;

      const filters = {};
      if (status) filters.status = status;
      if (vehicleId) filters.vehicleId = parseInt(vehicleId);
      if (startDate) filters.startDate = new Date(startDate);
      if (endDate) filters.endDate = new Date(endDate);
      if (limit) filters.limit = parseInt(limit);

      const records = await parkingService.getHistory(filters);

      return successResponse(
        res,
        { records, count: records.length },
        "Historial obtenido exitosamente"
      );
    } catch (error) {
      next(error);
    }
  }
  async getRecordById(req, res, next) {
    try {
      const { id } = req.params;
      const record = await parkingService.getRecordById(parseInt(id));

      return successResponse(res, { record }, "Registro obtenido exitosamente");
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      next(error);
    }
  }

  async getDailyStats(req, res, next) {
    try {
      const stats = await parkingService.getDailyStats();

      return successResponse(
        res,
        { stats },
        "Estadísticas obtenidas exitosamente"
      );
    } catch (error) {
      next(error);
    }
  }

  async getVehicleHistory(req, res, next) {
    try {
      const { vehicleId } = req.params;
      const records = await parkingService.getVehicleHistory(
        parseInt(vehicleId)
      );

      return successResponse(
        res,
        { records, count: records.length },
        "Historial del vehículo obtenido"
      );
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      next(error);
    }
  }

  async checkVehicleStatus(req, res, next) {
    try {
      const { plateNumber } = req.params;
      const status = await parkingService.checkVehicleStatus(plateNumber);

      return successResponse(res, status, status.message);
    } catch (error) {
      next(error);
    }
  }

  async cancelRecord(req, res, next) {
    try {
      const { id } = req.params;
      const record = await parkingService.cancelRecord(parseInt(id));

      return successResponse(
        res,
        { record },
        "Registro cancelado exitosamente"
      );
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      if (error.message.includes("Solo se pueden cancelar")) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }
}

module.exports = new ParkingController();
