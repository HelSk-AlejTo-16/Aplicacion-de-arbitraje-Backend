"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComplejoController = void 0;
const complejo_service_1 = require("../../services/canchas/complejo.service");
class ComplejoController {
    // POST: Agrega complejo + canchas
    static async crearLugar(req, res) {
        try {
            const { canchas, ...complejoData } = req.body;
            const data = await complejo_service_1.complejoService.agregarLugar(complejoData, canchas);
            res.status(201).json({ success: true, message: "Lugar creado con éxito", data });
        }
        catch (error) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }
    // GET: Lista complejos de una organización
    static async listarPorOrganizacion(req, res) {
        try {
            const { clave } = req.params;
            const { conCanchas } = req.query;
            const data = await complejo_service_1.complejoService.obtenerComplejosPorOrg(clave, conCanchas === 'true');
            res.json({ success: true, message: "Complejos recuperados", data });
        }
        catch (error) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }
    // PUT: Actualización de complejo y/o cancha
    static async actualizarLugarCombinado(req, res) {
        try {
            const { idComplejo, datosComplejo, idCancha, datosCancha } = req.body;
            const resultados = {};
            if (idComplejo)
                resultados.complejo = await complejo_service_1.complejoService.actualizarComplejo(idComplejo, datosComplejo);
            if (idCancha)
                resultados.cancha = await complejo_service_1.complejoService.actualizarCancha(idCancha, datosCancha);
            res.json({ success: true, message: "Actualización procesada", data: resultados });
        }
        catch (error) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }
    // GET: Detalle complejo + sus canchas
    static async detalleComplejo(req, res) {
        try {
            const data = await complejo_service_1.complejoService.obtenerDetalleComplejo(req.params.id);
            if (!data)
                return res.status(404).json({ success: false, message: "Complejo no encontrado", data: null });
            res.json({ success: true, message: "Detalle de complejo obtenido", data });
        }
        catch (error) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }
    // GET: Detalle de una sola cancha
    static async detalleCancha(req, res) {
        try {
            const data = await complejo_service_1.complejoService.obtenerDetalleCancha(req.params.id);
            if (!data)
                return res.status(404).json({ success: false, message: "Cancha no encontrada", data: null });
            res.json({ success: true, message: "Detalle de cancha obtenido", data });
        }
        catch (error) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }
    // DELETE: Baja lógica complejo y canchas
    static async bajaComplejo(req, res) {
        try {
            await complejo_service_1.complejoService.bajaComplejo(req.params.id);
            res.json({ success: true, message: "Complejo y canchas desactivados", data: null });
        }
        catch (error) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }
    // DELETE: Baja lógica de una sola cancha
    static async bajaCancha(req, res) {
        try {
            await complejo_service_1.complejoService.bajaCancha(req.params.id);
            res.json({ success: true, message: "Cancha desactivada", data: null });
        }
        catch (error) {
            res.status(500).json({ success: false, message: error.message, data: null });
        }
    }
}
exports.ComplejoController = ComplejoController;
