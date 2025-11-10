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

const validateCreateVehicle = [
  body('plateNumber')
    .trim()
    .notEmpty().withMessage('El número de placa es requerido')
    .isLength({ min: 2, max: 20 }).withMessage('La placa debe tener entre 2 y 20 caracteres')
    .matches(/^[A-Z0-9-]+$/i).withMessage('La placa solo puede contener letras, números y guiones')
    .customSanitizer(value => value.toUpperCase()),
  
  body('vehicleTypeId')
    .notEmpty().withMessage('El tipo de vehículo es requerido')
    .isInt({ min: 1 }).withMessage('El tipo de vehículo debe ser un número válido'),
  
  body('ownerName')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('El nombre del propietario no puede exceder 100 caracteres'),
  
  body('ownerPhone')
    .optional()
    .trim()
    .isLength({ max: 20 }).withMessage('El teléfono no puede exceder 20 caracteres')
    .matches(/^[0-9\s\-\+\(\)]+$/).withMessage('Formato de teléfono inválido'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Las notas no pueden exceder 500 caracteres'),
  
  handleValidationErrors
];

const validateUpdateVehicle = [
  body('plateNumber')
    .optional()
    .trim()
    .isLength({ min: 2, max: 20 }).withMessage('La placa debe tener entre 2 y 20 caracteres')
    .matches(/^[A-Z0-9-]+$/i).withMessage('La placa solo puede contener letras, números y guiones')
    .customSanitizer(value => value.toUpperCase()),
  
  body('vehicleTypeId')
    .optional()
    .isInt({ min: 1 }).withMessage('El tipo de vehículo debe ser un número válido'),
  
  body('ownerName')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('El nombre del propietario no puede exceder 100 caracteres'),
  
  body('ownerPhone')
    .optional()
    .trim()
    .isLength({ max: 20 }).withMessage('El teléfono no puede exceder 20 caracteres')
    .matches(/^[0-9\s\-\+\(\)]+$/).withMessage('Formato de teléfono inválido'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Las notas no pueden exceder 500 caracteres'),
  
  handleValidationErrors
];

module.exports = {
  validateCreateVehicle,
  validateUpdateVehicle
};