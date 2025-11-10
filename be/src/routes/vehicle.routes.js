const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const { verifyToken } = require('../middlewares/auth');
const { validateCreateVehicle, validateUpdateVehicle } = require('../validators/vehicleValidator');

router.get('/types', verifyToken, vehicleController.getVehicleTypes);

router.get('/', verifyToken, vehicleController.getAllVehicles);

router.get('/plate/:plateNumber', verifyToken, vehicleController.getVehicleByPlate);

router.get('/:id', verifyToken, vehicleController.getVehicleById);

router.post('/', verifyToken, validateCreateVehicle, vehicleController.createVehicle);

router.put('/:id', verifyToken, validateUpdateVehicle, vehicleController.updateVehicle);

router.delete('/:id', verifyToken, vehicleController.deleteVehicle);

module.exports = router;