// routes/auth.routes.ts
import { Router } from 'express';
import { loginOrganizadorController } from '../../controllers/loginOrganizador/loginOrganizador.controller';
import { verificarTokenMiddleware } from '../../middleware/auth/auth.middleware';
import loginOrganizadorService from '../../services/loginOrganizador/loginOrganizador.service'
import { isValidObjectId } from 'mongoose';

class LoginOrganizadorRoutes {
  public router: Router = Router();
  constructor() {
    this.config();
  }
  config(): void {
    this.router.post('/loginOrganizador', loginOrganizadorController);
    this.router.get('/perfil-organizador', verificarTokenMiddleware, async (req, res) => {
  try {
    // PRIMERO los logs
    console.log('=== DEBUG PERFIL BACKEND ===');
    console.log('Headers:', req.headers.authorization);
    console.log('req.organizador completo:', req.organizador);
    console.log('Tipo de req.organizador:', typeof req.organizador);
    console.log('Keys de req.organizador:', req.organizador ? Object.keys(req.organizador) : 'undefined');
    console.log('============================');
    
    // DESPUÉS extraer el ID
    const organizadorId = req.organizador?.organizadorId;
    console.log('✅ organizadorId extraído:', organizadorId);
    console.log('✅ Tipo de organizadorId:', typeof organizadorId);
    
    if (!organizadorId) {
      console.log('❌ No hay organizadorId');
      return res.status(401).json({ 
        success: false,
        message: 'No se proporcionó el ID del organizador',
        debug: req.organizador // Para ver qué hay realmente
      });
    }
    
    if (!isValidObjectId(organizadorId)) {
      console.log('❌ organizadorId no es válido como ObjectId');
      return res.status(400).json({ 
        success: false,
        message: 'ID inválido - Formato incorrecto',
        debug: { organizadorId, tipo: typeof organizadorId }
      });
    }
    
    console.log('🔍 Buscando organizador en DB...');
    const organizador = await loginOrganizadorService.obtenerOrganizadorPorId(organizadorId);
    
    if (!organizador) {
      console.log('❌ Organizador no encontrado en DB');
      return res.status(404).json({ 
        success: false,
        message: 'Organizador no encontrado' 
      });
    }
    
    console.log('✅ Organizador encontrado, enviando respuesta');
    res.json({ 
      success: true,
      organizador 
    });
  } catch (error) {
    console.error('💥 Error en perfil-organizador:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error al obtener perfil',
      error: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
});
  }}

const loginOrganizadorRoutes = new LoginOrganizadorRoutes;
export default loginOrganizadorRoutes.router;