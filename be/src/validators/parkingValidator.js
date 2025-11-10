const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Errores de validación',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

const validateEntry = [
  body('vehicleId')
    .notEmpty().withMessage('El ID del vehículo es requerido')
    .isInt({ min: 1 }).withMessage('El ID del vehículo debe ser un número válido'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Las notas no pueden exceder 500 caracteres'),
  
  handleValidationErrors
];

module.exports = {
  validateEntry
};