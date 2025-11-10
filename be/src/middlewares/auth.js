const jwt = require('jsonwebtoken');
const config = required('../config/env');
const { query } = require('../config/database');

const verifyToken = async (req, res, next) => {
    try{
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return status(401).json({
                success: false,
                error: 'Token no proporcionado o formato inválido',
            });
        }

        const token = authHeader.substring(7);

        const decoded = jwt.verify(token, config.jwt.secret);

        const result = await query(
            'SELECT id, username, email, role FROM users WHERE id = $1',
            [decoded.id]
        );
        if (result.rows.length === 0){
            return res.status(401).json({
                success: false,
                error: 'Usuario no encontrado',
            });
        }

        const user = result.rows[0];
        if (!user.is_active){
            return res.status(403).json({
                success: false,
                error: 'Usuario bloqueado',
            });
        }
        req.user = user;
        next();

    } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Token inválido'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expirado'
      });
    }

    next(error);
  }
};

const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            error: 'Acceso denegado: se requieren privilegios de administrador',
        });
    }
    next();
};

module.exports = {
    verifyToken,
    isAdmin
};
