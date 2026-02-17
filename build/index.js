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
const database_1 = require("./config/database");
const PasswordRecovery_routes_1 = __importDefault(require("./routes/passordRecovery/PasswordRecovery.routes"));
// import registerOrganizadorRoutes from './routes/old_organizador/OrganizadorRoute/Organizador.routes';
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
        this.app.set('port', process.env.PORT || 3006);
        this.app.use((0, morgan_1.default)('dev'));
        this.app.use((0, cors_1.default)());
        this.app.use(express_1.default.json({ limit: '30mb' }));
        this.app.use(express_1.default.urlencoded({ limit: '30mb', extended: false }));
        this.app.use(fileCleanup_middleware_1.fileCleanupMiddleware);
    }
    routes() {
        this.app.use('/api/password-recovery', PasswordRecovery_routes_1.default);
        // this.app.use('/api/organizadores', registerOrganizadorRoutes);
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
        this.app.listen(this.app.get('port'), () => {
            console.log('Server on port', this.app.get('port'));
        });
    }
}
const server = new Server();
server.start();
