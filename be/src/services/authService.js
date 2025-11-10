const User = require('../models/User');
const { generateToken } = require('../utils/token');

class AuthService {
  async login(username, password) {
    const user = await User.findByUsername(username);
    
    if (!user) {
      throw new Error('Credenciales inválidas');
    }

    if (!user.is_active) {
      throw new Error('Usuario bloqueado. Contacte al administrador');
    }

    const isValidPassword = await User.verifyPassword(password, user.password_hash);
    
    if (!isValidPassword) {
      throw new Error('Credenciales inválidas');
    }

    console.log('👤 Usuario encontrado:', {
      id: user.id,
      username: user.username,
      role: user.role
    });

    const token = generateToken(user);

    console.log('🔑 Token generado para usuario ID:', user.id);

    const { password_hash, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token
    };
  }

  async register(userData, createdBy) {
    const { username, email, password, role } = userData;

    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      throw new Error('El nombre de usuario ya está en uso');
    }

    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      throw new Error('El correo electrónico ya está en uso');
    }

    if (!['admin', 'user'].includes(role)) {
      throw new Error('Rol inválido');
    }

    const newUser = await User.create({
      username,
      email,
      password,
      role,
      created_by: createdBy
    });

    return newUser;
  }

  async validateToken(userId) {
    const user = await User.findById(userId);
    console.log('🔍 Validando token para userId:', userId, 'tipo:', typeof userId);
    
    if (!user) {
      console.log('❌ Usuario no encontrado con ID:', userId);
      throw new Error('Usuario no encontrado');
    }

    if (!user.is_active) {
      throw new Error('Usuario bloqueado');
    }

    console.log('✅ Usuario validado:', user.username);

    return user;
  }
}

module.exports = new AuthService();