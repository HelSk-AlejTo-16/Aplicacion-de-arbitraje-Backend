"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.complejoService = void 0;
const Cancha_1 = __importDefault(require("../../models/BD/Cancha"));
const Complejo_1 = __importDefault(require("../../models/BD/Complejo"));
class ComplejoService {
    /**
     * Genera un array de strings con rangos de una hora.
     * Ejemplo: (8, 10) => ["08:00 - 09:00", "09:00 - 10:00"]
     */
    generarIntervalos(horaInicio, horaFin) {
        const intervalos = [];
        if (horaInicio >= horaFin)
            return [];
        for (let i = horaInicio; i < horaFin; i++) {
            const inicio = `${i.toString().padStart(2, '0')}:00`;
            const fin = `${(i + 1).toString().padStart(2, '0')}:00`;
            intervalos.push(`${inicio} - ${fin}`);
        }
        return intervalos;
    }
    /**
     * Crea un nuevo complejo y sus canchas asociadas procesando los horarios automáticos.
     */
    async agregarLugar(complejoData, canchas) {
        const nuevoComplejo = await Complejo_1.default.create(complejoData);
        if (canchas && canchas.length > 0) {
            const canchasProcesadas = canchas.map(cancha => {
                const config = cancha.configuracion_horarios || {};
                const turnos = {
                    lunes: config.lunes ? this.generarIntervalos(config.lunes.inicio, config.lunes.fin) : [],
                    martes: config.martes ? this.generarIntervalos(config.martes.inicio, config.martes.fin) : [],
                    miercoles: config.miercoles ? this.generarIntervalos(config.miercoles.inicio, config.miercoles.fin) : [],
                    jueves: config.jueves ? this.generarIntervalos(config.jueves.inicio, config.jueves.fin) : [],
                    viernes: config.viernes ? this.generarIntervalos(config.viernes.inicio, config.viernes.fin) : [],
                    sabado: config.sabado ? this.generarIntervalos(config.sabado.inicio, config.sabado.fin) : [],
                    domingo: config.domingo ? this.generarIntervalos(config.domingo.inicio, config.domingo.fin) : []
                };
                return {
                    ...cancha,
                    id_complejo: nuevoComplejo._id,
                    turnos_disponibles: turnos
                };
            });
            await Cancha_1.default.insertMany(canchasProcesadas);
        }
        return nuevoComplejo;
    }
    /**
     * Actualiza los datos generales de un complejo.
     */
    async actualizarComplejo(id, data) {
        return await Complejo_1.default.findByIdAndUpdate(id, data, { new: true });
    }
    async actualizarCancha(id, idComplejo, data) {
        const canchaExistente = await Cancha_1.default.findById(id);
        if (!canchaExistente)
            throw new Error("Cancha no encontrada");
        const config = data.configuracion_horarios || {};
        const dias = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
        const turnosActualizados = { ...canchaExistente.turnos_disponibles };
        dias.forEach(dia => {
            if (config[dia]) {
                turnosActualizados[dia] = this.generarIntervalos(config[dia].inicio, config[dia].fin);
            }
        });
        const canchasProcesadas = {
            ...data,
            id_complejo: idComplejo,
            turnos_disponibles: turnosActualizados
        };
        return await Cancha_1.default.findByIdAndUpdate(id, canchasProcesadas, { new: true });
    }
    async insertarCancha(idComplejo, data) {
        const config = data.configuracion_horarios || {};
        const turnos = {
            lunes: config.lunes ? this.generarIntervalos(config.lunes.inicio, config.lunes.fin) : [],
            martes: config.martes ? this.generarIntervalos(config.martes.inicio, config.martes.fin) : [],
            miercoles: config.miercoles ? this.generarIntervalos(config.miercoles.inicio, config.miercoles.fin) : [],
            jueves: config.jueves ? this.generarIntervalos(config.jueves.inicio, config.jueves.fin) : [],
            viernes: config.viernes ? this.generarIntervalos(config.viernes.inicio, config.viernes.fin) : [],
            sabado: config.sabado ? this.generarIntervalos(config.sabado.inicio, config.sabado.fin) : [],
            domingo: config.domingo ? this.generarIntervalos(config.domingo.inicio, config.domingo.fin) : []
        };
        const canchasProcesadas = {
            ...data,
            id_complejo: idComplejo,
            turnos_disponibles: turnos
        };
        return await Cancha_1.default.insertMany(canchasProcesadas);
    }
    /**
     * Obtiene la información de un complejo y lista todas sus canchas asociadas.
     */
    async obtenerDetalleComplejo(id) {
        const complejo = await Complejo_1.default.findById(id).lean();
        if (!complejo)
            return null;
        const canchas = await Cancha_1.default.find({ id_complejo: id });
        return { ...complejo, canchas };
    }
    /**
     * Obtiene el detalle de una sola cancha incluyendo la información de su complejo (Populate).
     */
    async obtenerDetalleCancha(id) {
        return await Cancha_1.default.findById(id).populate('id_complejo');
    }
    /**
     * Lista complejos por organización, opcionalmente incluyendo sus canchas.
     */
    async obtenerComplejosPorOrg(clave, conCanchas) {
        const complejos = await Complejo_1.default.find({ clave_organizacion: clave }).lean();
        if (conCanchas) {
            return await Promise.all(complejos.map(async (comp) => {
                const canchas = await Cancha_1.default.find({ id_complejo: comp._id });
                return { ...comp, canchas };
            }));
        }
        return complejos;
    }
    /**
     * Baja lógica de un complejo y todas sus canchas vinculadas.
     */
    async bajaComplejo(id) {
        await Cancha_1.default.updateMany({ id_complejo: id }, { estado: 'inactiva' });
        return await Complejo_1.default.findByIdAndUpdate(id, { estado: 'inactivo' }, { new: true });
    }
    /**
     * Baja lógica de una sola cancha.
     */
    async bajaCancha(id) {
        return await Cancha_1.default.findByIdAndUpdate(id, { estado: 'inactiva' }, { new: true });
    }
}
exports.complejoService = new ComplejoService();
