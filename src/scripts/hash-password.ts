import * as bcrypt from 'bcrypt';

const SALT_ROUNDS = 10; // Factor de salt (10 típicamente usado en la plataforma)

/**
 * Script para hashear contraseñas manualmente
 * Ejecución: npx ts-node src/scripts/hash-password.ts "miPassword123"
 */
async function hashearContrasena() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error('❌ Error: Debes proveer una contraseña para hashear.');
    console.log('💡 Uso correcto: npx ts-node src/scripts/hash-password.ts "TuContraseña"');
    process.exit(1);
  }

  const plainPassword = args[0];

  try {
    console.log(`⏳ Generando hash para: "${plainPassword}" ...`);
    console.log(`🔧 Salt Rounds: ${SALT_ROUNDS}`);
    
    const hash = await bcrypt.hash(plainPassword, SALT_ROUNDS);
    
    console.log('--------------------------------------------------');
    console.log('✅ HASH GENERADO EXITOSAMENTE:');
    console.log(hash);
    console.log('--------------------------------------------------');
    
  } catch (error) {
    console.error('❌ Error al generar el hash:', error);
  }
}

hashearContrasena();
