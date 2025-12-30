// src/jobs/cleanupTokens.job.ts
import cron from 'node-cron';
import LoginService from '../services/loginService/login_user.service';

/**
 * Ejecuta limpieza de tokens expirados cada día a las 3 AM
 */
export const iniciarLimpiezaTokens = () => {
  cron.schedule('0 3 * * *', async () => {
    console.log('🧹 Iniciando limpieza de tokens expirados...');
    
    try {
      const tokensEliminados = await LoginService.limpiarTokensExpirados();
      console.log(`✅ Limpieza completada: ${tokensEliminados} tokens eliminados`);
    } catch (error) {
      console.error('❌ Error en limpieza de tokens:', error);
    }
  });

  console.log('✅ Cron job de limpieza de tokens configurado');
};

// Instalación: npm install node-cron @types/node-cron