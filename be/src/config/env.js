require('dotenv').config();

const config = {
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',

    database: {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        name: process.env.DB_NAME || 'parking_controldb',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD
    },

    jwt: {
        secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
        expiresIn: process.env.JWT_EXPIRE || '24h'
    },

    corsOrigin: process.env.CORS_ORIGIN,

    rates: {
        standard: 15.00,
        special: 10.00,
        motorcycle: 0.00
    }
};

const requiredEnvVars = ['DB_PASSWORD', 'JWT_SECRET'];

const missingVars = requiredEnvVars.filter(
    envVar => !process.env[envVar]
);

if (missingVars.length > 0) {
    console.warn(
        `Advertencia: Faltan las siguientes variables de entorno requeridas: ${missingVars.join(', ')}`
    );
}

module.exports = config;

