// routes/passwordRecovery.routes.ts
import { Router } from 'express';
import PasswordRecoveryController from '../../controllers/passordRecovery/PasswordRecovery.controller';
import { verificarTokenMiddleware } from '../../middleware/auth/auth.middleware';

class PasswordRecoveryRoutes {
    public router: Router = Router();
    constructor() {
        this.config();
    }

    config(): void {
        this.router.post('/auth/forgot-password', PasswordRecoveryController.solicitarRecuperacion);
        this.router.post('/auth/validate-token', PasswordRecoveryController.validarToken);
        this.router.post('/auth/reset-password', PasswordRecoveryController.restablecerContraseña);
        this.router.post('/auth/change-password', verificarTokenMiddleware, PasswordRecoveryController.cambiarContraseña);
    }
}

const passwordRecoveryRoutes = new PasswordRecoveryRoutes();
export default passwordRecoveryRoutes.router;