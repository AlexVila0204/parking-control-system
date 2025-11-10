const userService = require("../services/userService");
const {
  successResponse,
  errorResponse,
  createdResponse,
  notFoundResponse,
} = require("../utils/responseHandler");

class UserController {
  async getAllUsers(req, res, next) {
    try {
      const { role, is_active } = req.query;

      const filters = {};
      if (role) filters.role = role;
      if (is_active !== undefined) filters.is_active = is_active === "true";

      const users = await userService.getAllUsers(filters);

      return successResponse(
        res,
        { users, count: users.length },
        "Usuarios obtenidos exitosamente"
      );
    } catch (error) {
      next(error);
    }
  }

  async getUserById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(parseInt(id));

      return successResponse(res, { user }, "Usuario obtenido exitosamente");
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      next(error);
    }
  }

  async createUser(req, res, next) {
    try {
      const userData = req.body;
      const createdBy = req.user.id;

      const user = await userService.createUser(userData, createdBy);

      return createdResponse(res, { user }, "Usuario creado exitosamente");
    } catch (error) {
      if (
        error.message.includes("ya existe") ||
        error.message.includes("debe tener")
      ) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }

  async updateUser(req, res, next) {
    try {
      const { id } = req.params;
      const updates = req.body;
      const requestingUser = req.user;

      const user = await userService.updateUser(
        parseInt(id),
        updates,
        requestingUser
      );

      return successResponse(res, { user }, "Usuario actualizado exitosamente");
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      if (
        error.message.includes("permiso") ||
        error.message.includes("Solo puedes")
      ) {
        return errorResponse(res, error.message, 403);
      }
      if (error.message.includes("ya está en uso")) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }

  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;
      const requestingUserId = req.user.id;

      await userService.deleteUser(parseInt(id), requestingUserId);

      return successResponse(res, null, "Usuario eliminado exitosamente");
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      if (error.message.includes("No puedes eliminar")) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }

  async toggleUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { is_active } = req.body;
      const requestingUserId = req.user.id;

      if (is_active === undefined) {
        return errorResponse(res, "El campo is_active es requerido", 400);
      }

      const user = await userService.toggleUserStatus(
        parseInt(id),
        is_active,
        requestingUserId
      );

      const message = is_active ? "Usuario activado" : "Usuario bloqueado";
      return successResponse(res, { user }, message);
    } catch (error) {
      if (error.message.includes("no encontrado")) {
        return notFoundResponse(res, error.message);
      }
      if (error.message.includes("No puedes bloquear")) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const { id } = req.params;
      const { oldPassword, newPassword } = req.body;

      if (parseInt(id) !== req.user.id) {
        return errorResponse(
          res,
          "Solo puedes cambiar tu propia contraseña",
          403
        );
      }

      if (!oldPassword || !newPassword) {
        return errorResponse(
          res,
          "Contraseña actual y nueva son requeridas",
          400
        );
      }

      await userService.changePassword(parseInt(id), oldPassword, newPassword);

      return successResponse(res, null, "Contraseña actualizada exitosamente");
    } catch (error) {
      if (
        error.message.includes("incorrecta") ||
        error.message.includes("debe tener")
      ) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }
}

module.exports = new UserController();
