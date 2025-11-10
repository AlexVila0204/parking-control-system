const { testConn, query} = require('../src/config/database');

async function checkSetup() {
    console.log('Iniciando verificación de configuración...');

    try {
        console.log('Verificando conexión a la base de datos...');
        await testConn();

        console.log('Verificando tablas necesarias...');
        const tables = await query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            ORDER BY table_name;
        `);

        if (tables.rows.length === 0) {
            console.error('No se encontraron tablas en la base de datos. Por favor, ejecuta npm run db:migrate.');
            process.exit(1);
        } else {
            console.log('Tablas encontradas en la base de datos:');
            tables.rows.forEach(row => { console.log(`- ${row.table_name}`);  });
        }

        console.log('\nVerificacion datos de prueba...');
        const users = await query('SELECT COUNT(*) FROM users;');
        const vehicles = await query('SELECT COUNT(*) FROM vehicles;');

        console.log(`Usuarios: ${users.rows[0].count}`);
        console.log(`Vehículos: ${vehicles.rows[0].count}`);

        if (users.rows[0].count == 0) {
            console.warn('No se encontraron usuarios en la base de datos. Considera ejecutar npm run db:seed.');
        }

        console.log('\nVerificación de configuración completada exitosamente.');
        process.exit(0);
    } catch (error) {
    console.error('\nError:', error.message);
    console.log('\nVerifica:');
    console.log('   1. PostgreSQL está corriendo');
    console.log('   2. La base de datos "parking_controldb" existe');
    console.log('   3. Las credenciales en .env son correctas');
    console.log('   4. Has ejecutado las migraciones\n');
    process.exit(1);
  }
}

checkSetup();