const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/env');
const { testConn } = require('./config/database');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const vehicleRoutes = require('./routes/vehicle.routes');
const parkingRoutes = require('./routes/parking.routes');

const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(helmet());

app.use(cors({
    origin: config.corsOrigin,
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded  ({ extended: true }));

if (config.nodeEnv === 'development') {
    app.use(morgan('dev'));
}

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.nodeEnv
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/parking', parkingRoutes);

app.use( (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada',
        path: req.originalUrl
    });
});

const startServer = async () => {
    try{
        const dbConnected = await testConn();

        if (!dbConnected){
            console.error('No se pudo iniciar el servidor debido a problemas de conexión a la base de datos');
            process.exit(1);
        }
        app.listen(config.port, () => {
            console.log(`\n================================`);
            console.log(`Servidor iniciado`);
            console.log(`puerto: ${config.port}`);
            console.log(`entorno: ${config.nodeEnv}`);
            console.log(`health: http://localhost:${config.port}/health`);
            console.log(`================================\n`);
        });
    } catch (error){
        console.error('Error al iniciar el servidor', error);
        process.exit(1);
    }
};

process.on('unhandledRejection', (err) => {
    console.error('Rechazo no manejado:', err);
    console.error(err.name, err.message);
    process.exit(1);
});

process.on('uncaughtException', (err) => {
    console.error('Excepción no capturada:', err);
    console.error(err.name, err.message);
    process.exit(1);
});

if (process.env.NODE_ENV !== 'test') {
    startServer();
}

module.exports = app;