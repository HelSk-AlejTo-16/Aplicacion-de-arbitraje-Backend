"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.disconnectDB = exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const cleanupTokens_job_1 = require("../jobs/cleanupTokens.job");
const getMongoUri = () => {
    return (process.env.MONGODB_URI ||
        process.env.MONGO_URI ||
        'mongodb://localhost:27017/liga').trim();
};
const connectDB = async () => {
    const mongoUri = getMongoUri();
    const isLocal = mongoUri.includes('localhost') || mongoUri.includes('127.0.0.1');
    try {
        await mongoose_1.default.connect(mongoUri);
        (0, cleanupTokens_job_1.iniciarLimpiezaTokens)();
        console.log(`✅ Conectado a MongoDB exitosamente (${isLocal ? 'local' : 'remoto/cloud'})`);
    }
    catch (error) {
        console.error('❌ Error al conectar a MongoDB:', error);
        process.exit(1);
    }
};
exports.connectDB = connectDB;
const disconnectDB = async () => {
    if (mongoose_1.default.connection.readyState !== 0) {
        await mongoose_1.default.connection.close();
        console.log('🔌 Conexión de MongoDB cerrada limpiamente');
    }
};
exports.disconnectDB = disconnectDB;
// Eventos de conexión
mongoose_1.default.connection.on('connected', () => {
    console.log('Mongoose conectado a la base de datos');
});
mongoose_1.default.connection.on('error', (err) => {
    console.error('Error en la conexión de Mongoose:', err);
});
mongoose_1.default.connection.on('disconnected', () => {
    console.log('Mongoose desconectado');
});
