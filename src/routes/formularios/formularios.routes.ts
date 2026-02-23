/**
 * ============================================
 * RUTAS: FORMULARIOS DE SATISFACCIÓN
 * ============================================
 * Rutas para el módulo de bienestar psicológico
 * de árbitros post-partido
 */

import { Router } from 'express';
import { CatalogoPreguntasController } from '../../controllers/catalogopreguntassatisfaccion/catalogopreguntassatisfaccion.controller';
import { FormularioSatisfaccionController } from '../../controllers/formulariosatisfaccion/formulariosatisfaccion.controller';
// import { verificarTokenMiddleware } from '../../middleware/auth/auth.middleware';

class SatisfaccionRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // ============================================
        // RUTAS DE CATÁLOGO DE PREGUNTAS (Admin)
        // ============================================
        
        // Seed de preguntas iniciales
        this.router.post('/preguntas/seed', CatalogoPreguntasController.seedPreguntas);
        
        // Obtener formulario completo (para el frontend del árbitro)
        this.router.get('/preguntas/formulario', CatalogoPreguntasController.obtenerFormularioCompleto);
        
        // Obtener solo preguntas activas
        this.router.get('/preguntas/activas', CatalogoPreguntasController.obtenerActivas);
        
        // Estadísticas del catálogo
        this.router.get('/preguntas/estadisticas', CatalogoPreguntasController.obtenerEstadisticas);
        
        // Reordenar preguntas
        this.router.put('/preguntas/reordenar', CatalogoPreguntasController.reordenarPreguntas);
        
        // CRUD de preguntasa
        this.router.post('/preguntas', CatalogoPreguntasController.crearPregunta);
        this.router.get('/preguntas', CatalogoPreguntasController.listarPreguntas);
        this.router.get('/preguntas/:codigo', CatalogoPreguntasController.obtenerPorCodigo);
        this.router.put('/preguntas/:codigo', CatalogoPreguntasController.actualizarPregunta);
        this.router.patch('/preguntas/:codigo/desactivar', CatalogoPreguntasController.desactivarPregunta);
        this.router.patch('/preguntas/:codigo/activar', CatalogoPreguntasController.activarPregunta);

        // ============================================
        // RUTAS DE FORMULARIOS (Árbitros)
        // ============================================
        
        // Formularios pendientes del árbitro
        this.router.get(
            '/formularios/pendientes/:idArbitro',
            FormularioSatisfaccionController.obtenerPendientes
        );
        
        // Historial del árbitro
        this.router.get(
            '/formularios/historial/:idArbitro',
            FormularioSatisfaccionController.obtenerHistorial
        );
        
        // Tendencias del árbitro
        this.router.get(
            '/formularios/tendencias/:idArbitro',
            FormularioSatisfaccionController.obtenerTendencias
        );
        
        // Obtener formulario para responder
        this.router.get(
            '/formularios/:id',
            FormularioSatisfaccionController.obtenerParaResponder
        );
        
        // Guardar respuestas
        this.router.post(
            '/formularios/:id/respuestas',
            FormularioSatisfaccionController.guardarRespuestas
        );

        // ============================================
        // RUTAS ADMINISTRATIVAS
        // ============================================
        
        // Crear formularios para un partido (se llama al finalizar partido)
        this.router.post(
            '/formularios/partido/:idPartido',
            FormularioSatisfaccionController.crearFormulariosPartido
        );
        
        // Formularios que requieren seguimiento (psicólogo/admin)
        this.router.get(
            '/formularios/seguimiento',
            FormularioSatisfaccionController.obtenerRequierenSeguimiento
        );
        
        // Marcar seguimiento realizado
        this.router.patch(
            '/formularios/:id/seguimiento',
            FormularioSatisfaccionController.marcarSeguimiento
        );
        
        // Estadísticas generales
        this.router.get(
            '/estadisticas',
            FormularioSatisfaccionController.obtenerEstadisticas
        );
    }
}

export default new SatisfaccionRoutes().router;
