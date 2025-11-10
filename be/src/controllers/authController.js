const authService = require("../services/authService");
const {
  successResponse,
  errorResponse,
  createdResponse,
  unauthorizedResponse,
} = require("../utils/responseHandler");

class AuthController {
  async login(req, res, next) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return errorResponse(res, "Username y password son requeridos", 400);
      }

      const result = await authService.login(username, password);

      return successResponse(res, result, "Inicio de sesión exitoso");
    } catch (error) {
      if (
        error.message.includes("Credenciales") ||
        error.message.includes("bloqueado")
      ) {
        return unauthorizedResponse(res, error.message);
      }
      next(error);
    }
  }

  async register(req, res, next) {
    try {
      const { username, email, password, role } = req.body;
      const createdBy = req.user.id;

      if (!username || !email || !password || !role) {
        return errorResponse(res, "Todos los campos son requeridos", 400);
      }

      const user = await authService.register(
        { username, email, password, role },
        createdBy
      );

      return createdResponse(res, { user }, "Usuario registrado exitosamente");
    } catch (error) {
      if (
        error.message.includes("ya está en uso") ||
        error.message.includes("inválido")
      ) {
        return errorResponse(res, error.message, 400);
      }
      next(error);
    }
  }

  async getCurrentUser(req, res, next) {
    try {
      const user = await authService.validateToken(req.user.id);
      return successResponse(res, { user }, "Usuario obtenido exitosamente");
    } catch (error) {
      next(error);
    }
  }

  async logout(req, res) {
    return successResponse(res, null, "Sesión cerrada exitosamente");
  }
}

module.exports = new AuthController();
