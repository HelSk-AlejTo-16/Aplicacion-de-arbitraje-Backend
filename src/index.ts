import dotenv from 'dotenv';
dotenv.config();

import express, { Application, Request, Response } from 'express';
import http from 'http';
import morgan from 'morgan';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './config/database';

import passwordRecoveryRoutes from './routes/passordRecovery/PasswordRecovery.routes';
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
import partidoRoutes from './routes/partidos/partidos.arbitro.routes';
import actaPartidoRoutes from './routes/ligas/acta.routes';
import formulariosRoutes from './routes/formularios/formularios.routes';

class Server {
  public app: Application;
  private httpServer?: http.Server;

  constructor() {
    this.app = express();
    this.config();
    this.routes();
  }

  config(): void {
    const port = Number(process.env.PORT) || 3006;
    const host = process.env.HOST || '0.0.0.0';
    const isProduction = process.env.NODE_ENV === 'production';

    this.app.set('port', port);
    this.app.set('host', host);
    // Necesario detrás de proxies inversos como Railway / Render / Nginx
    this.app.set('trust proxy', 1);

    this.app.use(morgan(isProduction ? 'combined' : 'dev'));
    this.app.use(this.buildCorsMiddleware());
    this.app.use(express.json({ limit: '30mb' }));
    this.app.use(express.urlencoded({ limit: '30mb', extended: false }));
    this.app.use(fileCleanupMiddleware);
  }

  private buildCorsMiddleware() {
    const rawOrigins = process.env.CORS_ORIGIN?.trim();
    if (!rawOrigins || rawOrigins === '*') {
      return cors();
    }

    const allowedOrigins = rawOrigins
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    return cors({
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

  routes(): void {
    // Health checks para Railway, Render, Docker y monitoreo local
    const healthHandler = (_req: Request, res: Response) => {
      const dbStates: Record<number, string> = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting',
      };
      const dbState = dbStates[mongoose.connection.readyState] ?? 'unknown';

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

    this.app.use('/api/password-recovery', passwordRecoveryRoutes);
    this.app.use('/api/participantes', ParticipanteRoutes);
    this.app.use('/api/auth', loginRoutes);
    this.app.use('/api', UsuarioRoutes);
    this.app.use('/api', OrganizadorRoutes);
    this.app.use('/api/usuarios', eliminarUsuarioRoutes);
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
    this.app.use('/api/formulario/', formulariosRoutes);
  }

  async start(): Promise<void> {
    await connectDB();

    const port: number = this.app.get('port');
    const host: string = this.app.get('host');

    this.httpServer = this.app.listen(port, host, () => {
      console.log(
        `🚀 Servidor BioProde escuchando en http://${host}:${port} [${process.env.NODE_ENV || 'development'}]`
      );
    });

    this.registerGracefulShutdown();
  }

  private registerGracefulShutdown(): void {
    const shutdown = async (signal: string) => {
      console.log(`\n🛑 Señal ${signal} recibida. Cerrando servidor limpiamente...`);
      try {
        if (this.httpServer) {
          await new Promise<void>((resolve, reject) => {
            this.httpServer!.close((err) => (err ? reject(err) : resolve()));
          });
        }
        await disconnectDB();
        process.exit(0);
      } catch (err) {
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
