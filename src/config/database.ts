import mongoose from 'mongoose';
import { iniciarLimpiezaTokens } from '../jobs/cleanupTokens.job';

const getMongoUri = (): string => {
  return (
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://localhost:27017/liga'
  ).trim();
};

export const connectDB = async (): Promise<void> => {
  const mongoUri = getMongoUri();
  const isLocal =
    mongoUri.includes('localhost') || mongoUri.includes('127.0.0.1');

  try {
    await mongoose.connect(mongoUri);
    iniciarLimpiezaTokens();
    console.log(
      `✅ Conectado a MongoDB exitosamente (${isLocal ? 'local' : 'remoto/cloud'})`
    );
  } catch (error) {
    console.error('❌ Error al conectar a MongoDB:', error);
    process.exit(1);
  }
};

export const disconnectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('🔌 Conexión de MongoDB cerrada limpiamente');
  }
};

// Eventos de conexión
mongoose.connection.on('connected', () => {
  console.log('Mongoose conectado a la base de datos');
});

mongoose.connection.on('error', (err) => {
  console.error('Error en la conexión de Mongoose:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose desconectado');
});
