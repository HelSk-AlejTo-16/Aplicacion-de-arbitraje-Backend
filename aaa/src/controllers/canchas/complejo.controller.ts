import { Request, Response } from 'express';
import { complejoService } from '../../services/canchas/complejo.service';

export class ComplejoController {
    // POST: Agrega complejo + canchas
    static async crearLugar(req: Request, res: Response) {
        try {
            const { canchas, ...complejoData } = req.body;
            const data = await complejoService.agregarLugar(complejoData, canchas);
            res.status(201).json({ success: true, message: "Lugar creado con éxito", data });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }

    // GET: Lista complejos de una organización
    static async listarPorOrganizacion(req: Request, res: Response) {
        try {
            const { clave } = req.params;
            const { conCanchas } = req.query;
            const data = await complejoService.obtenerComplejosPorOrg(clave, conCanchas === 'true');
            res.json({ success: true, message: "Complejos recuperados", data });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }

    // PUT: Actualización de complejo y/o cancha
    static async actualizarLugarCombinado(req: Request, res: Response) {
        try {
            const { idComplejo, datosComplejo, idCancha, datosCancha } = req.body;
            const resultados: any = {};
            console.log(req.body);

            // 1. Actualizar Complejo
            if (idComplejo && datosComplejo) {
                resultados.complejo = await complejoService.actualizarComplejo(idComplejo, datosComplejo);
            }

            // 2. Lógica de Cancha (Actualizar O Insertar)
            if (datosCancha) {
                if (idCancha) {
                    // Si hay ID, actualizamos
                    resultados.cancha = await complejoService.actualizarCancha(idCancha, idComplejo, datosCancha);
                } else {
                    // Si NO hay ID, insertamos
                    resultados.cancha = await complejoService.insertarCancha(idComplejo, datosCancha);
                }
            }

            res.json({ success: true, message: "Actualización procesada", data: resultados });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    // GET: Detalle complejo + sus canchas
    static async detalleComplejo(req: Request, res: Response) {
        try {
            const data = await complejoService.obtenerDetalleComplejo(req.params.id);
            if (!data) return res.status(404).json({ success: false, message: "Complejo no encontrado", data: null });
            res.json({ success: true, message: "Detalle de complejo obtenido", data });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }

    // GET: Detalle de una sola cancha
    static async detalleCancha(req: Request, res: Response) {
        try {
            const data = await complejoService.obtenerDetalleCancha(req.params.id);
            if (!data) return res.status(404).json({ success: false, message: "Cancha no encontrada", data: null });
            res.json({ success: true, message: "Detalle de cancha obtenido", data });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }

    // DELETE: Baja lógica complejo y canchas
    static async bajaComplejo(req: Request, res: Response) {
        try {
            await complejoService.bajaComplejo(req.params.id);
            res.json({ success: true, message: "Complejo y canchas desactivados", data: null });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }

    // DELETE: Baja lógica de una sola cancha
    static async bajaCancha(req: Request, res: Response) {
        try {
            await complejoService.bajaCancha(req.params.id);
            res.json({ success: true, message: "Cancha desactivada", data: null });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }
}