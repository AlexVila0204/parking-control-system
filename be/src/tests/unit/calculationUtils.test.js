const { calculateParkingCost, calculateElapsedTime, estimateCost, formatCurrency } = require('../../utils/calculation');

describe('Calculation Utils - calculateParkingCost', () => {
  describe('Cálculo básico de horas', () => {
    test('Debe cobrar 1 hora por 30 minutos (redondeo hacia arriba)', () => {
      const entry = new Date('2024-01-01T10:00:00');
      const exit = new Date('2024-01-01T10:30:00');
      const hourlyRate = 15;

      const result = calculateParkingCost(entry, exit, hourlyRate);

      expect(result.hoursCharged).toBe(1);
      expect(result.totalAmount).toBe(15);
      expect(result.exactHours).toBe(0.5);
    });

    test('Debe cobrar 2 horas por 1 hora y 1 minuto', () => {
      const entry = new Date('2024-01-01T10:00:00');
      const exit = new Date('2024-01-01T11:01:00');
      const hourlyRate = 15;

      const result = calculateParkingCost(entry, exit, hourlyRate);

      expect(result.hoursCharged).toBe(2);
      expect(result.totalAmount).toBe(30);
    });

    test('Debe cobrar exactamente 1 hora por 60 minutos exactos', () => {
      const entry = new Date('2024-01-01T10:00:00');
      const exit = new Date('2024-01-01T11:00:00');
      const hourlyRate = 15;

      const result = calculateParkingCost(entry, exit, hourlyRate);

      expect(result.hoursCharged).toBe(1);
      expect(result.totalAmount).toBe(15);
    });

    test('Debe cobrar 3 horas por 2 horas y 30 minutos', () => {
      const entry = new Date('2024-01-01T10:00:00');
      const exit = new Date('2024-01-01T12:30:00');
      const hourlyRate = 15;

      const result = calculateParkingCost(entry, exit, hourlyRate);

      expect(result.hoursCharged).toBe(3);
      expect(result.totalAmount).toBe(45);
    });
  });

  describe('Tarifas diferentes', () => {
    test('Debe calcular correctamente con tarifa de vehículo especial ($5)', () => {
      const entry = new Date('2024-01-01T10:00:00');
      const exit = new Date('2024-01-01T12:30:00');
      const hourlyRate = 5;

      const result = calculateParkingCost(entry, exit, hourlyRate);

      expect(result.hoursCharged).toBe(3);
      expect(result.totalAmount).toBe(15);
    });

    test('Debe retornar 0 para motocicletas (tarifa 0)', () => {
      const entry = new Date('2024-01-01T10:00:00');
      const exit = new Date('2024-01-01T15:30:00');
      const hourlyRate = 0;

      const result = calculateParkingCost(entry, exit, hourlyRate);

      expect(result.hoursCharged).toBe(6);
      expect(result.totalAmount).toBe(0);
    });
  });

  describe('Casos extremos', () => {
    test('Debe manejar menos de 1 minuto como 1 hora', () => {
      const entry = new Date('2024-01-01T10:00:00');
      const exit = new Date('2024-01-01T10:00:30');
      const hourlyRate = 15;

      const result = calculateParkingCost(entry, exit, hourlyRate);

      expect(result.hoursCharged).toBe(1);
      expect(result.totalAmount).toBe(15);
    });

    test('Debe calcular correctamente estadías de varios días', () => {
      const entry = new Date('2024-01-01T10:00:00');
      const exit = new Date('2024-01-02T14:30:00');
      const hourlyRate = 15;

      const result = calculateParkingCost(entry, exit, hourlyRate);

      expect(result.hoursCharged).toBe(29);
      expect(result.totalAmount).toBe(435);
    });

    test('Debe redondear correctamente el monto a 2 decimales', () => {
      const entry = new Date('2024-01-01T10:00:00');
      const exit = new Date('2024-01-01T12:00:00');
      const hourlyRate = 15.99;

      const result = calculateParkingCost(entry, exit, hourlyRate);

      expect(result.hoursCharged).toBe(2);
      expect(result.totalAmount).toBe(31.98);
    });
  });

  describe('Validaciones', () => {
    test('Debe lanzar error si la tarifa es negativa', () => {
      const entry = new Date('2024-01-01T12:00:00');
      const exit = new Date('2024-01-01T10:00:00');
      const hourlyRate = 15;

      expect(() => {
        calculateParkingCost(entry, exit, hourlyRate);
      }).toThrow('la hora de salida debe ser posterior a la hora de entrada');
    });

    test('Debe lanzar error si la tarifa es negativa', () => {
      const entry = new Date('2024-01-01T10:00:00');
      const exit = new Date('2024-01-01T11:00:00');
      const hourlyRate = -5;

      expect(() => {
        calculateParkingCost(entry, exit, hourlyRate);
      }).toThrow('la tarifa por hora no puede ser negativa');
    });

    test('Debe lanzar error si no se pasan objetos Date', () => {
      expect(() => {
        calculateParkingCost('2024-01-01', '2024-01-02', 15);
      }).toThrow('fechas en el formato incorrecto');
    });
  });
});

describe('Calculation Utils - calculateElapsedTime', () => {
  test('Debe calcular tiempo transcurrido correctamente', () => {
    const entryTime = new Date(Date.now() - 3665000); // Hace 1h 1min 5s
    const result = calculateElapsedTime(entryTime);

    expect(result.hours).toBe(1);
    expect(result.minutes).toBe(1);
    expect(result.seconds).toBe(5);
  });
});

describe('Calculation Utils - formatCurrency', () => {
  test('Debe formatear correctamente un monto', () => {
    expect(formatCurrency(15)).toBe('$15.00');
    expect(formatCurrency(15.5)).toBe('$15.50');
    expect(formatCurrency(15.99)).toBe('$15.99');
  });
});