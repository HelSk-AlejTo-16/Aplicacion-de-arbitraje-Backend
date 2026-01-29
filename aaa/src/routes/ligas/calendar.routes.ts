import { Router } from 'express';
import { CalendarController } from '../../controllers/ligas/jornadas/calendar.controller';

class CalendarRoutes {
    
    public router: Router = Router();
    private calendarController: CalendarController;

    constructor() {
        this.calendarController = new CalendarController();
        this.config();
    }

    config(): void {
        // Validar configuración para generación de jornadas
        this.router.post('/validar-configuracion', 
            this.calendarController.validarConfiguracion.bind(this.calendarController)
        );

        // Generar previsualización de jornadas (sin guardar)
        this.router.post('/generar-preview', 
            this.calendarController.generarJornadasPreview.bind(this.calendarController)
        );

        // Guardar jornadas generadas en la base de datos
        this.router.post('/guardar', 
            this.calendarController.guardarJornadas.bind(this.calendarController)
        );

        // Generar y guardar jornadas en un solo paso
        this.router.post('/generar-guardar', 
            this.calendarController.generarYGuardarJornadas.bind(this.calendarController)
        );

        // Obtener configuración por defecto para una liga
        this.router.get('/config-default/:idLiga', 
            this.calendarController.obtenerConfiguracionDefault.bind(this.calendarController)
        );

        // Cancelar jornadas programadas
        this.router.post('/cancelar', 
            this.calendarController.cancelarJornadas.bind(this.calendarController)
        );
    }
}

export default new CalendarRoutes().router;