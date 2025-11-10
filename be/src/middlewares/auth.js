const jwt = require("jsonwebtoken");
const config = require("../config/env");
const { query } = require("../config/database");

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("❌ Token no proporcionado o formato inválido");
      return res.status(401).json({
        success: false,
        error: "Token no proporcionado o formato inválido",
      });
    }

    const token = authHeader.substring(7);

    const decoded = jwt.verify(token, config.jwt.secret);

    console.log("🔓 Token decodificado:", {
      userId: decoded.userId,
      username: decoded.username,
      role: decoded.role,
    });

    const result = await query(
      "SELECT id, username, email, role, is_active FROM users WHERE id = $1",
      [decoded.userId]
    );

    console.log(
      "🔎 Búsqueda de usuario por ID:",
      decoded.userId,
      "Resultados:",
      result.rows.length
    );

    if (result.rows.length === 0) {
      console.log("❌ Usuario no encontrado en BD con ID:", decoded.userId);
      return res.status(401).json({
        success: false,
        error: "Usuario no encontrado",
      });
    }

    const user = result.rows[0];
    console.log( "Estado de activación del usuario:", user.is_active);
    if (!user.is_active) {
      console.log("❌ Usuario bloqueado:", user.username);
      return res.status(403).json({
        success: false,
        error: "Usuario bloqueado",
      });
    }

     console.log('✅ Usuario autenticado:', user.username);
    req.user = user;
    next();
  } catch (error) {
     console.error('❌ Error en verifyToken:', error.message);
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        error: "Token inválido",
      });
    }

    if (error.name === "TokenExpiredError") {
      console.log("❌ Token expirado");
      return res.status(401).json({
        success: false,
        error: "Token expirado",
      });
    }

    next(error);
  }
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    console.log("❌ Acceso denegado: se requieren privilegios de administrador para el usuario:", req.user.username);
    return res.status(403).json({
      success: false,
      error: "Acceso denegado: se requieren privilegios de administrador",
    });
  }
  next();
};

module.exports = {
  verifyToken,
  isAdmin,
};
