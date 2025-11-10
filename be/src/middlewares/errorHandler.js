

const errorHandler = (err, req, res, next) => {
    console.error('Error capturado', err);

    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            error: 'Error de validación',
            details: err.message
        });
    }

    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            error: 'Token inválido',
        });
    }

    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            error: 'Token expirado',
        })
    }
if (err.code && err.code.startsWith('23')) { 
    if (err.code === '23505') { 
      return res.status(409).json({
        success: false,
        error: 'El registro ya existe',
        details: err.detail
      });
    }
    
    if (err.code === '23503') { 
      return res.status(400).json({
        success: false,
        error: 'Violación de integridad referencial',
        details: err.detail
      });
    }
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';

  res.status(statusCode).json({
        success: false,
        error: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
