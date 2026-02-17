import dotenv from 'dotenv';
dotenv.config();

import express, { Application } from 'express';
import morgan from 'morgan';
import cors from 'cors';
import { connectDB } from './config/database';

import passwordRecoveryRoutes from './routes/passordRecovery/PasswordRecovery.routes'
// import registerOrganizadorRoutes from './routes/old_organizador/OrganizadorRoute/Organizador.routes';
import loginRoutes from './routes/login/login.routes';
import UsuarioRoutes from './routes/usuario/usuario_estandar/createUsuario.routes';
import OrganizadorRoutes from './routes/usuario/organizador/organizador.routes';
import eliminarUsuarioRoutes from './routes/usuario/usuario_estandar/eliminarUsuario.routes';
import getOrganizadorRoutes from './routes/usuario/organizador/getOrganizador.routes';
import EquipoRoutes from './routes/equipo/equipo.routes';
import ArbitroRoutes from './routes/usuario/arbitro/arbitro.routes';
import entrenadorRoutes from './routes/usuario/entrenador/entrenador.routes';
import CategoriaRoutes from './routes/categoria/categoria.routes';
import ObservadorRoutes from './routes/usuario/observador/observador.routes';
import ParticipanteRoutes from './routes/usuario/participante/participante.routes';
import { fileCleanupMiddleware } from './middleware/BarrenderoQueBarre/fileCleanup.middleware';
import jugadorEquipoRoutes from './routes/jugadorequipo/jugadorEquipo.routes';
import complejoRoutes from './routes/canchas/complejo.routes';
import ligasRoutes from './routes/ligas/ligas.routes';
import jornadaRoutes from './routes/ligas/jornadas.routes';
import calendarRoutes from './routes/ligas/calendar.routes';
import { Entrenador } from './models/user_models/usuarios/Entrenador.model';
import partidoRoutes from './routes/partidos/partidos.arbitro.routes';
import actaPartidoRoutes from './routes/ligas/acta.routes';
import formulariosRoutes from './routes/formularios/formularios.routes';

class Server {

    public app: Application;

    constructor() {
        this.app = express();
        this.config();
        this.routes();
    }

    config(): void {
        this.app.set('port', process.env.PORT || 3006);
        this.app.use(morgan('dev'));
        this.app.use(cors());
        this.app.use(express.json({ limit: '30mb' }));
        this.app.use(express.urlencoded({ limit: '30mb', extended: false }));
        this.app.use(fileCleanupMiddleware);
    }


    routes(): void {
        this.app.use('/api/password-recovery', passwordRecoveryRoutes);
        // this.app.use('/api/organizadores', registerOrganizadorRoutes);
        this.app.use('/api/participantes', ParticipanteRoutes);
        this.app.use('/api/auth', loginRoutes);
        this.app.use('/api', UsuarioRoutes);
        this.app.use('/api', OrganizadorRoutes);
        this.app.use('/api/usuarios', eliminarUsuarioRoutes)
        this.app.use('/api/usuarios/organizadores', getOrganizadorRoutes);
        this.app.use('/api', ArbitroRoutes);
        this.app.use('/api', entrenadorRoutes);
        this.app.use('/api', EquipoRoutes);
        this.app.use('/api/categorias', CategoriaRoutes);
        this.app.use('/api', ObservadorRoutes);
        this.app.use('/api/jugadores-equipo/', jugadorEquipoRoutes);
        this.app.use('/api/canchas/', complejoRoutes);
        this.app.use('/api/ligas/', ligasRoutes);
        this.app.use('/api/jornadas/', jornadaRoutes);
        this.app.use('/api/calendar/', calendarRoutes);
        this.app.use('/api/partidos/', partidoRoutes);
        this.app.use('/api/actas/', actaPartidoRoutes);
        this.app.use('/api/formulario/',formulariosRoutes)

    }

    async start(): Promise<void> {
        await connectDB();
        this.app.listen(this.app.get('port'), () => {
            console.log('Server on port', this.app.get('port'));
        });
    }
    //

}


const server = new Server();
server.start();