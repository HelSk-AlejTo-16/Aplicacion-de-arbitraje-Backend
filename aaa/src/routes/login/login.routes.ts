import { Router } from 'express';
import {
  loginController,
  refreshTokenController,
  logoutController
} from '../../controllers/loginController/login_user.controller';
import { verificarTokenMiddleware } from '../../middleware/auth/auth.middleware';
import loginService from '../../services/loginService/login_user.service';
import { isValidObjectId } from 'mongoose';

class AuthRoutes {
  public router: Router = Router();

  constructor() {
    this.config();
  }

  config(): void {
    // Login para cualquier tipo de usuario
    this.router.post('/login', loginController);

    // Refresh token endpoint
    this.router.post('/refresh-token', refreshTokenController);

    // Logout
    this.router.post('/logout', verificarTokenMiddleware, logoutController);

    // Perfil del usuario autenticado
    this.router.get('/perfil', verificarTokenMiddleware, async (req, res) => {
      // ... (mismo código que ya tienes)
    });

    // Verificar token (ahora verifica access token)
    this.router.get('/verify-token', verificarTokenMiddleware, (req, res) => {
      res.json({
        success: true,
        usuario: req.usuario,
        message: 'Access token válido',
        token_type: 'access'
      });
    });

    // Health check
    this.router.get('/health', (req, res) => {
      res.json({
        success: true,
        message: 'Sistema de autenticación funcionando',
        timestamp: new Date().toISOString()
      });
    });
  }
}

const authRoutes = new AuthRoutes();
export default authRoutes.router;