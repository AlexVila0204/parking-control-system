const { generateToken, verifyToken } = require('../../utils/token');
const config = require('../../config/env');
describe('Token Utils', () => {
  const mockUser = {
    id: 1,
    username: 'testuser',
    role: 'user'
  };

  describe('generateToken', () => {
    test('Debe generar un token válido', () => {
      const token = generateToken(mockUser);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); 
    });

    test('El token debe contener la información del usuario', () => {
      const token = generateToken(mockUser);
      const decoded = verifyToken(token);
      
      expect(decoded.userId).toBe(mockUser.id);
      expect(decoded.username).toBe(mockUser.username);
      expect(decoded.role).toBe(mockUser.role);
    });
  });

  describe('verifyToken', () => {
    test('Debe verificar un token válido', () => {
      const token = generateToken(mockUser);
      const decoded = verifyToken(token);
      
      expect(decoded).toBeDefined();
      expect(decoded.userId).toBe(mockUser.id);
    });

    test('Debe lanzar error con token inválido', () => {
      const invalidToken = 'invalid.token.here';
      
      expect(() => {
        verifyToken(invalidToken);
      }).toThrow('Token inválido');
    });

    test('Debe lanzar error con token vacío', () => {
      expect(() => {
        verifyToken('');
      }).toThrow();
    });
  });
});