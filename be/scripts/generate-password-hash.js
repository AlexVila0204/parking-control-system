const bcrypt = require('bcryptjs');


const password = process.argv[2];

if (!password) {
  console.log('Error: Debes proporcionar una contraseña');
  console.log('');
  console.log('Uso:');
  console.log('  node scripts/generate-password-hash.js <password>');
  console.log('');
  console.log('Ejemplo:');
  console.log('  node scripts/generate-password-hash.js Admin123!');
  process.exit(1);
}

async function generateHash() {
  console.log('Generando hash de contraseña...\n');
  
  const hash = await bcrypt.hash(password, 10);
  
  console.log('Password:', password);
  console.log('Hash:    ', hash);
  console.log('');
  console.log('Hash generado exitosamente');
  console.log('');
  console.log('Copia el hash y úsalo en tu archivo de seeds o en la base de datos');
}

generateHash();