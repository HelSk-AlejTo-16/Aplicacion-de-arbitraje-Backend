"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/ligas/update/updateLigas.service.ts
const Liga_1 = __importDefault(require("../../../models/BD/Liga"));
const Equipo_1 = __importDefault(require("../../../models/BD/Equipo"));
class UpdateLigaService {
    /**
     * Agrega uno o varios equipos a una liga usando clave_organizacion
     */
    async agregarEquipos(ligaId, clavesEquipos) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        // Verificar que los equipos existen y están activos
        const equipos = await Equipo_1.default.find({
            clave_organizacion: { $in: clavesEquipos },
            estado: 'activo'
        });
        console.log('🔍 Equipos encontrados en BD:', equipos.length);
        console.log('🔍 Claves buscadas:', clavesEquipos);
        if (equipos.length === 0) {
            throw new Error('No se encontraron equipos activos con las claves proporcionadas');
        }
        const clavesEncontradas = equipos.map(e => e.clave_organizacion);
        const clavesNoEncontradas = clavesEquipos.filter(c => !clavesEncontradas.includes(c));
        // Limpiar strings vacíos
        const equiposActuales = (liga.equipos_inscritos || [])
            .filter(clave => clave && clave.trim() !== '');
        console.log('✅ Equipos actuales después de limpiar:', equiposActuales);
        const equiposNuevos = clavesEncontradas.filter(clave => !equiposActuales.includes(clave));
        console.log('🆕 Equipos nuevos a agregar:', equiposNuevos);
        if (equiposNuevos.length === 0) {
            throw new Error('Todos los equipos ya están inscritos en la liga');
        }
        // Agregar los equipos
        liga.equipos_inscritos = [...equiposActuales, ...equiposNuevos];
        await liga.save();
        // ❌ QUITAR EL POPULATE - No funciona con strings
        // En su lugar, buscar los equipos manualmente
        const equiposInscritos = await Equipo_1.default.find({
            clave_organizacion: { $in: liga.equipos_inscritos }
        }).lean();
        return {
            liga: {
                ...liga.toObject(),
                equipos_detalle: equiposInscritos // Agregar los equipos como campo extra
            },
            equipos_agregados: equiposNuevos.length,
            equipos_no_encontrados: clavesNoEncontradas
        };
    }
    /**
     * Elimina un equipo de una liga
     */
    async eliminarEquipo(ligaId, claveEquipo) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        const equiposActuales = liga.equipos_inscritos || [];
        const index = equiposActuales.indexOf(claveEquipo);
        if (index === -1) {
            throw new Error('El equipo no está inscrito en esta liga');
        }
        liga.equipos_inscritos = equiposActuales.filter(c => c !== claveEquipo);
        await liga.save();
        return liga;
    }
    /**
     * Obtiene los equipos inscritos en una liga con sus datos completos
     */
    async obtenerEquiposInscritos(ligaId) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        const clavesEquipos = liga.equipos_inscritos || [];
        if (clavesEquipos.length === 0) {
            return [];
        }
        const equipos = await Equipo_1.default.find({
            clave_organizacion: { $in: clavesEquipos }
        }).lean();
        return equipos;
    }
}
exports.default = new UpdateLigaService();
