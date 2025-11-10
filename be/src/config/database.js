const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'parking_controldb',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

pool.on('error', (err, client) => {
    console.error('Error inesperado en cliente de la base de datos', err);
    process.exit(-1);
});

const testConn = async () => {
    try{
        const client = await pool.connect();
        console.log('Conexión exitosa a la base de datos');
        const result = await client.query('SELECT NOW()');
        console.log('Hora actual de la base de datos:', result.rows[0]); 
        client.release();
        return true;

    } catch (error) {
        console.error('Error al conectar a la base de datos', error);
        return false;
    }

};

const query = async (text, params) => {
    const start = Date.now();
    try {
        const result = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('Consulta ejecutada', { text, duration, rows: result.rowCount });
        return result;
    } catch (error){
        console.error('Error en la consulta', { text, error });
        throw error;
    }
};

module.exports = {
    pool,
    query,
    testConn,
}
