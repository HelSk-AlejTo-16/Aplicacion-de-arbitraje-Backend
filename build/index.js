"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const morgan_1 = __importDefault(require("morgan"));
const cors_1 = __importDefault(require("cors"));
const mongoose_1 = __importDefault(require("mongoose"));
const database_1 = require("./config/database");
const PasswordRecovery_routes_1 = __importDefault(require("./routes/passordRecovery/PasswordRecovery.routes"));
const login_routes_1 = __importDefault(require("./routes/login/login.routes"));
const createUsuario_routes_1 = __importDefault(require("./routes/usuario/usuario_estandar/createUsuario.routes"));
const organizador_routes_1 = __importDefault(require("./routes/usuario/organizador/organizador.routes"));
const eliminarUsuario_routes_1 = __importDefault(require("./routes/usuario/usuario_estandar/eliminarUsuario.routes"));
const getOrganizador_routes_1 = __importDefault(require("./routes/usuario/organizador/getOrganizador.routes"));
const equipo_routes_1 = __importDefault(require("./routes/equipo/equipo.routes"));
const arbitro_routes_1 = __importDefault(require("./routes/usuario/arbitro/arbitro.routes"));
const entrenador_routes_1 = __importDefault(require("./routes/usuario/entrenador/entrenador.routes"));
const categoria_routes_1 = __importDefault(require("./routes/categoria/categoria.routes"));
const observador_routes_1 = __importDefault(require("./routes/usuario/observador/observador.routes"));
const participante_routes_1 = __importDefault(require("./routes/usuario/participante/participante.routes"));
const fileCleanup_middleware_1 = require("./middleware/BarrenderoQueBarre/fileCleanup.middleware");
const jugadorEquipo_routes_1 = __importDefault(require("./routes/jugadorequipo/jugadorEquipo.routes"));
const complejo_routes_1 = __importDefault(require("./routes/canchas/complejo.routes"));
const ligas_routes_1 = __importDefault(require("./routes/ligas/ligas.routes"));
const jornadas_routes_1 = __importDefault(require("./routes/ligas/jornadas.routes"));
const calendar_routes_1 = __importDefault(require("./routes/ligas/calendar.routes"));
const partidos_arbitro_routes_1 = __importDefault(require("./routes/partidos/partidos.arbitro.routes"));
const acta_routes_1 = __importDefault(require("./routes/ligas/acta.routes"));
const formularios_routes_1 = __importDefault(require("./routes/formularios/formularios.routes"));
class Server {
    constructor() {
        this.app = (0, express_1.default)();
        this.config();
        this.routes();
    }
    config() {
        const port = Number(process.env.PORT) || 3006;
        const host = process.env.HOST || '0.0.0.0';
        const isProduction = process.env.NODE_ENV === 'production';
        this.app.set('port', port);
        this.app.set('host', host);
        // Necesario detrás de proxies inversos como Railway / Render / Nginx
        this.app.set('trust proxy', 1);
        this.app.use((0, morgan_1.default)(isProduction ? 'combined' : 'dev'));
        this.app.use(this.buildCorsMiddleware());
        this.app.use(express_1.default.json({ limit: '30mb' }));
        this.app.use(express_1.default.urlencoded({ limit: '30mb', extended: false }));
        this.app.use(fileCleanup_middleware_1.fileCleanupMiddleware);
    }
    buildCorsMiddleware() {
        const rawOrigins = process.env.CORS_ORIGIN?.trim();
        if (!rawOrigins || rawOrigins === '*') {
            return (0, cors_1.default)();
        }
        const allowedOrigins = rawOrigins
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean);
        return (0, cors_1.default)({
            origin: (origin, callback) => {
                // Permitir peticiones sin Origin (apps móviles Flutter, Postman, healthchecks)
                if (!origin || allowedOrigins.includes(origin)) {
                    return callback(null, true);
                }
                return callback(new Error(`Origen CORS no permitido: ${origin}`));
            },
            credentials: true,
        });
    }
    routes() {
        // Health checks para Railway, Render, Docker y monitoreo local
        const healthHandler = (_req, res) => {
            const dbStates = {
                0: 'disconnected',
                1: 'connected',
                2: 'connecting',
                3: 'disconnecting',
            };
            const dbState = dbStates[mongoose_1.default.connection.readyState] ?? 'unknown';
            res.status(200).json({
                status: 'ok',
                service: 'bioprode-backend',
                environment: process.env.NODE_ENV || 'development',
                database: dbState,
                uptimeSeconds: Math.floor(process.uptime()),
                timestamp: new Date().toISOString(),
            });
        };
        this.app.get('/', healthHandler);
        this.app.get('/health', healthHandler);
        this.app.use('/api/password-recovery', PasswordRecovery_routes_1.default);
        this.app.use('/api/participantes', participante_routes_1.default);
        this.app.use('/api/auth', login_routes_1.default);
        this.app.use('/api', createUsuario_routes_1.default);
        this.app.use('/api', organizador_routes_1.default);
        this.app.use('/api/usuarios', eliminarUsuario_routes_1.default);
        this.app.use('/api/usuarios/organizadores', getOrganizador_routes_1.default);
        this.app.use('/api', arbitro_routes_1.default);
        this.app.use('/api', entrenador_routes_1.default);
        this.app.use('/api', equipo_routes_1.default);
        this.app.use('/api/categorias', categoria_routes_1.default);
        this.app.use('/api', observador_routes_1.default);
        this.app.use('/api/jugadores-equipo/', jugadorEquipo_routes_1.default);
        this.app.use('/api/canchas/', complejo_routes_1.default);
        this.app.use('/api/ligas/', ligas_routes_1.default);
        this.app.use('/api/jornadas/', jornadas_routes_1.default);
        this.app.use('/api/calendar/', calendar_routes_1.default);
        this.app.use('/api/partidos/', partidos_arbitro_routes_1.default);
        this.app.use('/api/actas/', acta_routes_1.default);
        this.app.use('/api/formulario/', formularios_routes_1.default);
    }
    async start() {
        await (0, database_1.connectDB)();
        const port = this.app.get('port');
        const host = this.app.get('host');
        this.httpServer = this.app.listen(port, host, () => {
            console.log(`🚀 Servidor BioProde escuchando en http://${host}:${port} [${process.env.NODE_ENV || 'development'}]`);
        });
        this.registerGracefulShutdown();
    }
    registerGracefulShutdown() {
        const shutdown = async (signal) => {
            console.log(`\n🛑 Señal ${signal} recibida. Cerrando servidor limpiamente...`);
            try {
                if (this.httpServer) {
                    await new Promise((resolve, reject) => {
                        this.httpServer.close((err) => (err ? reject(err) : resolve()));
                    });
                }
                await (0, database_1.disconnectDB)();
                process.exit(0);
            }
            catch (err) {
                console.error('❌ Error durante el cierre del servidor:', err);
                process.exit(1);
            }
        };
        process.once('SIGINT', () => void shutdown('SIGINT'));
        process.once('SIGTERM', () => void shutdown('SIGTERM'));
    }
}
const server = new Server();
server.start();
