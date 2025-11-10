const User = require('../models/User');

class UserService {
  async getAllUsers(filters = {}) {
    return await User.findAll(filters);
  }

  async getUserById(id) {
    const user = await User.findById(id);
    
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    return user;
  }

  async createUser(userData, createdById) {
    const { username, email, password, role } = userData;

    if (username.length < 3) {
      throw new Error('El username debe tener al menos 3 caracteres');
    }

    if (password.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres');
    }

    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      throw new Error('El nombre de usuario ya existe');
    }

    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      throw new Error('El correo electrónico ya existe');
    }


    return await User.create({
      username,
      email,
      password,
      role: role || 'user',
      created_by: createdById
    });
  }

  async updateUser(id, updates, requestingUser) {
    const user = await User.findById(id);
    
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    if (requestingUser.role !== 'admin' && requestingUser.id !== id) {
      throw new Error('No tienes permiso para actualizar este usuario');
    }

    if (requestingUser.role !== 'admin') {
      const { username } = updates;
      
      if (Object.keys(updates).length > 1 || !username) {
        throw new Error('Solo puedes actualizar tu nombre de usuario');
      }

      if (username !== user.username) {
        const existing = await User.findByUsername(username);
        if (existing) {
          throw new Error('El nombre de usuario ya está en uso');
        }
      }

      return await User.update(id, { username });
    }

    if (updates.username && updates.username !== user.username) {
      const existing = await User.findByUsername(updates.username);
      if (existing) {
        throw new Error('El nombre de usuario ya está en uso');
      }
    }

    if (updates.email && updates.email !== user.email) {
      const existing = await User.findByEmail(updates.email);
      if (existing) {
        throw new Error('El correo electrónico ya está en uso');
      }
    }

    return await User.update(id, updates);
  }

  async deleteUser(id, requestingUserId) {
    if (id === requestingUserId) {
      throw new Error('No puedes eliminar tu propia cuenta');
    }

    const user = await User.findById(id);
    
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    return await User.hardDelete(id);
  }

  async toggleUserStatus(id, isActive, requestingUserId) {
    if (id === requestingUserId) {
      throw new Error('No puedes bloquear tu propia cuenta');
    }

    const user = await User.findById(id);
    
    if (!user) {
      throw new Error('Usuario no encontrado');
    }
    console.log(user);

    return await User.toggleActive(id, isActive);
  }
  async changePassword(userId, oldPassword, newPassword) {
    const user = await User.findByUsername(
      (await User.findById(userId)).username
    );

    const isValid = await User.verifyPassword(oldPassword, user.password_hash);
    
    if (!isValid) {
      throw new Error('Contraseña actual incorrecta');
    }

    if (newPassword.length < 6) {
      throw new Error('La nueva contraseña debe tener al menos 6 caracteres');
    }

    return await User.update(userId, { password: newPassword });
  }
}

module.exports = new UserService();