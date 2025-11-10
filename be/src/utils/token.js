const jwt = require('jsonwebtoken');
const config = require('../config/env');

function generateToken(user){
    const payload = {
        userId: user.id,
        username: user.username,
        role: user.role
    };

    return jwt.sign(payload, config.jwt.secret, { 
        expiresIn: config.jwt.expiresIn
    });

}

function verifyToken(token){
    try {
        return jwt.verify(token, config.jwt.secret);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw new Error('Token expirado');
        }
        if (error.name === 'JsonWebTokenError') {
            throw new Error('Token inválido');
        }
        throw error;

    }
}


function extractTokenFromHeader(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

module.exports = {
  generateToken,
  verifyToken,
  extractTokenFromHeader
};