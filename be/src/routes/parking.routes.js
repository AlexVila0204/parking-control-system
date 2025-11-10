const express = require('express');
const router = express.Router();
const parkingController = require('../controllers/parkingController');
const { verifyToken } = require('../middlewares/auth');
const { validateEntry } = require('../validators/parkingValidator');

router.get('/active', verifyToken, parkingController.getActiveVehicles);

router.get('/history', verifyToken, parkingController.getHistory);

router.get('/stats/daily', verifyToken, parkingController.getDailyStats);

router.get('/check/:plateNumber', verifyToken, parkingController.checkVehicleStatus);

router.get('/vehicle/:vehicleId/history', verifyToken, parkingController.getVehicleHistory);

router.get('/:id', verifyToken, parkingController.getRecordById);

router.post('/entry', verifyToken, validateEntry, parkingController.registerEntry);

router.post('/exit/:id', verifyToken, parkingController.registerExit);

router.put('/:id/cancel', verifyToken, parkingController.cancelRecord);

module.exports = router;