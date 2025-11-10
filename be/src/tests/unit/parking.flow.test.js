const request = require('supertest');
const app = require('../../app');
const { pool } = require('../../config/database');
describe('Flujo Completo de Estacionamiento', () => {
  let authToken;
  let vehicleId;
  let parkingRecordId;

  const testVehicle = {
    plateNumber: 'TEST999',
    vehicleTypeId: 1,
    ownerName: 'Usuario Test',
    ownerPhone: '555-9999'
  };

  describe('1. Autenticación', () => {
    test('POST /api/auth/login - Debe hacer login correctamente', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'admin',
          password: 'Admin123!'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data).toHaveProperty('user');

      authToken = response.body.data.token;
    });

    test('POST /api/auth/login - Debe fallar con credenciales incorrectas', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'admin',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('2. Registro de Vehículo', () => {
    test('POST /api/vehicles - Debe registrar un nuevo vehículo', async () => {
      const response = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testVehicle);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.vehicle.plateNumber).toBe('TEST999');

      vehicleId = response.body.data.vehicle.id;
    });

    test('POST /api/vehicles - No debe permitir duplicados', async () => {
      const response = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testVehicle);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('3. Entrada al Estacionamiento', () => {
    test('POST /api/parking/entry - Debe registrar la entrada', async () => {
      const response = await request(app)
        .post('/api/parking/entry')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          vehicleId: vehicleId,
          notes: 'Test de entrada'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.record.status).toBe('active');

      parkingRecordId = response.body.data.record.id;
    });

    test('POST /api/parking/entry - No debe permitir entrada duplicada', async () => {
      const response = await request(app)
        .post('/api/parking/entry')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          vehicleId: vehicleId
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('ya tiene un registro activo');
    });
  });

  describe('4. Consultas', () => {
    test('GET /api/parking/active - Debe listar vehículos activos', async () => {
      const response = await request(app)
        .get('/api/parking/active')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.records)).toBe(true);
      expect(response.body.data.records.length).toBeGreaterThan(0);
    });

    test('GET /api/parking/check/:plateNumber - Debe verificar estado', async () => {
      const response = await request(app)
        .get('/api/parking/check/TEST999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.isParked).toBe(true);
    });
  });

  describe('5. Salida del Estacionamiento', () => {
    test('POST /api/parking/exit/:id - Debe registrar la salida y calcular costo', async () => {
      await new Promise(resolve => setTimeout(resolve, 2000));

      const response = await request(app)
        .post(`/api/parking/exit/${parkingRecordId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.record.status).toBe('completed');
      expect(response.body.data.record).toHaveProperty('hoursCharged');
      expect(response.body.data.record).toHaveProperty('totalAmount');
      expect(response.body.data.record.hoursCharged).toBeGreaterThan(0);
    });

    test('POST /api/parking/exit/:id - No debe permitir salida duplicada', async () => {
      const response = await request(app)
        .post(`/api/parking/exit/${parkingRecordId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
    });
  });

  describe('6. Historial', () => {
    test('GET /api/parking/history - Debe obtener historial', async () => {
      const response = await request(app)
        .get('/api/parking/history')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.records)).toBe(true);
    });

    test('GET /api/parking/stats/daily - Debe obtener estadísticas', async () => {
      const response = await request(app)
        .get('/api/parking/stats/daily')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.stats).toHaveProperty('activeVehicles');
      expect(response.body.data.stats).toHaveProperty('completedToday');
      expect(response.body.data.stats).toHaveProperty('totalRevenue');
    });
  });

  describe('7. Limpieza', () => {
    test('DELETE /api/vehicles/:id - Debe eliminar el vehículo de prueba', async () => {
      const response = await request(app)
        .delete(`/api/vehicles/${vehicleId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});


afterAll(async () => {
  await pool.end();
});