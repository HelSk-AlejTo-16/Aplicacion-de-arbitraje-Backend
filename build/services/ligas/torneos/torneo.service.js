"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.torneoService = exports.TorneoService = void 0;
const mongoose_1 = require("mongoose");
const Liga_1 = __importDefault(require("../../../models/BD/Liga"));
const BracketTorneo_1 = __importDefault(require("../../../models/BD/BracketTorneo"));
const Partido_1 = __importDefault(require("../../../models/BD/Partido"));
const Equipo_1 = __importDefault(require("../../../models/BD/Equipo"));
const jornadaGenerator_service_1 = require("../jornadas/jornadaGenerator.service");
const equiposCategoria_service_1 = __importDefault(require("../jornadas/equiposCategoria.service"));
const jornadaGenerator = new jornadaGenerator_service_1.JornadaGeneratorService();
class TorneoService {
    // ─── 1. CREAR BRACKETS VACÍOS ─────────────────────────────────────
    async crearBracketsVacios(idLiga, categorias) {
        const resultados = [];
        for (const cat of categorias) {
            const existente = await BracketTorneo_1.default.findOne({
                id_liga: new mongoose_1.Types.ObjectId(idLiga),
                id_categoria: cat.id_categoria,
            });
            if (existente) {
                resultados.push(existente);
                continue;
            }
            const idsPartidosCreados = [];
            let idBracketCreado = null;
            try {
                const tamano = this._siguientePotencia2(cat.num_equipos);
                const rondas = this._generarEstructuraBracket(tamano);
                rondas[0].estado = 'en_curso';
                // PASO 1: Crear bracket vacío
                const bracket = await BracketTorneo_1.default.create({
                    id_liga: new mongoose_1.Types.ObjectId(idLiga),
                    id_categoria: cat.id_categoria,
                    rondas,
                    estado: 'en_curso',
                });
                idBracketCreado = bracket._id;
                // PASO 2: Crear partidos vacíos para TODAS las rondas
                // PASO 2 y 3: Crear partidos para TODAS las rondas
                for (let r = 0; r < bracket.rondas.length; r++) {
                    const idsEstaRonda = [];
                    await this._crearPartidosVacios(idLiga, cat.id_categoria, rondas[r], idBracketCreado.toString(), idsEstaRonda);
                    // Acumular para rollback global
                    idsPartidosCreados.push(...idsEstaRonda);
                    // Asignar ids a esta ronda específica
                    bracket.rondas[r].partidos = bracket.rondas[r].partidos.map((p, i) => ({
                        ...p,
                        id_partido: idsEstaRonda[i],
                    }));
                }
                await bracket.save();
                resultados.push(bracket);
            }
            catch (error) {
                console.error(`Error en crearBracketsVacios para categoría ${cat.id_categoria}:`, error);
                if (idsPartidosCreados.length > 0) {
                    await Partido_1.default.deleteMany({ _id: { $in: idsPartidosCreados } });
                    console.log(`🗑️ Rollback: ${idsPartidosCreados.length} partidos eliminados`);
                }
                if (idBracketCreado) {
                    await BracketTorneo_1.default.findByIdAndDelete(idBracketCreado);
                    console.log(`🗑️ Rollback: bracket ${idBracketCreado} eliminado`);
                }
                throw new Error(`Error creando bracket para categoría ${cat.id_categoria}: ${error.message}`);
            }
        }
        return resultados;
    }
    // ─── 2. OBTENER BRACKET ───────────────────────────────────────────
    // async obtenerBracket(
    //   idLiga: string,
    //   idCategoria: string,
    // ): Promise<IBracketTorneo | null> {
    //   return BracketTorneo.findOne({
    //     id_liga: new Types.ObjectId(idLiga),
    //     id_categoria: idCategoria
    //   });
    // }
    // ─── 2b. OBTENER BRACKET EN FORMATO UNIFICADO ────────────────────────
    async obtenerBracket(idLiga, idCategoria) {
        try {
            const bracket = await BracketTorneo_1.default.findOne({
                id_liga: new mongoose_1.Types.ObjectId(idLiga),
                id_categoria: idCategoria,
            });
            if (!bracket)
                return null;
            // Obtener todos los partidos del bracket de una sola query
            const partidos = await Partido_1.default.find({ id_bracket: bracket._id });
            // Mapear id_partido → Partido para acceso O(1)
            const partidoMap = new Map(partidos.map((p) => [p._id.toString(), p]));
            const rondasUnificadas = bracket.rondas.map((ronda) => ({
                numero_ronda: ronda.numero_ronda,
                nombre: ronda.nombre,
                estado: ronda.estado,
                partidos: ronda.partidos.map((pb) => {
                    const partidoDoc = pb.id_partido
                        ? partidoMap.get(pb.id_partido.toString())
                        : undefined;
                    let partido_generado;
                    if (partidoDoc) {
                        partido_generado = {
                            id_temporal: partidoDoc._id.toString(),
                            equipo_local: partidoDoc.equipos.local.id_equipo?.toString() ?? '',
                            equipo_visitante: partidoDoc.equipos.visitante.id_equipo?.toString() ?? '',
                            id_categoria: partidoDoc.id_categoria,
                            fecha_programada: partidoDoc.horarios.programado.fecha,
                            hora_inicio: partidoDoc.horarios.programado.hora_inicio,
                            hora_fin: partidoDoc.horarios.programado.hora_termino,
                            id_cancha: partidoDoc.cancha.id_cancha
                                ? new mongoose_1.Types.ObjectId(partidoDoc.cancha.id_cancha.toString())
                                : new mongoose_1.Types.ObjectId(),
                            arbitro_principal: partidoDoc.arbitraje.id_arbitro_principal?.toString() ?? '',
                            turno: jornadaGenerator.determinarTurno(partidoDoc.horarios.programado.hora_inicio),
                            restricciones_cumplidas: {
                                equipo_descanso_previo: true,
                                arbitro_disponible: true,
                                cancha_disponible: true,
                                equipo_no_juega_doble: true,
                                categoria_valida: true,
                                horario_permitido: true,
                            },
                        };
                    }
                    return {
                        id_partido: pb.id_partido,
                        posicion: pb.posicion,
                        equipo_local: pb.equipo_local,
                        equipo_visitante: pb.equipo_visitante,
                        ganador: pb.ganador,
                        origen_local: pb.origen_local,
                        origen_visitante: pb.origen_visitante,
                        partido_generado,
                    };
                }),
            }));
            return {
                _id: bracket._id,
                id_liga: bracket.id_liga,
                id_categoria: bracket.id_categoria,
                rondas: rondasUnificadas,
                estado: bracket.estado,
                campeon: bracket.campeon,
            };
        }
        catch (error) {
            console.error('Error obteniendo bracket unificado:', error);
            throw error;
        }
    }
    // ─── 7. EDITAR PARTIDO DE BRACKET ────────────────────────────────
    async editarPartidoBracket(idPartido, cambios) {
        const partido = await Partido_1.default.findById(idPartido);
        if (!partido)
            throw new Error(`Partido no encontrado: ${idPartido}`);
        // Solo se pueden editar partidos que no han iniciado
        if (partido.estado === 'en_juego' || partido.estado === 'finalizado') {
            throw new Error('No se puede editar un partido que ya ha iniciado o finalizado');
        }
        if (cambios.equipo_local) {
            partido.equipos.local.id_equipo = new mongoose_1.Types.ObjectId(cambios.equipo_local);
            partido.equipos.local.nombre = (await Equipo_1.default.findById(cambios.equipo_local))?.nombre_equipo ?? '';
        }
        if (cambios.equipo_visitante) {
            partido.equipos.visitante.id_equipo = new mongoose_1.Types.ObjectId(cambios.equipo_visitante);
            partido.equipos.visitante.nombre = (await Equipo_1.default.findById(cambios.equipo_visitante))?.nombre_equipo ?? '';
        }
        if (cambios.fecha_programada) {
            partido.horarios.programado.fecha = new Date(cambios.fecha_programada);
        }
        if (cambios.hora_inicio) {
            partido.horarios.programado.hora_inicio = cambios.hora_inicio;
        }
        if (cambios.hora_fin) {
            partido.horarios.programado.hora_termino = cambios.hora_fin;
        }
        if (cambios.id_cancha) {
            partido.cancha.id_cancha = new mongoose_1.Types.ObjectId(cambios.id_cancha.toString());
        }
        if (cambios.arbitro_principal) {
            partido.arbitraje.id_arbitro_principal = new mongoose_1.Types.ObjectId(cambios.arbitro_principal);
        }
        await partido.save();
    }
    // ─── 3. ASIGNAR EQUIPOS A UN PARTIDO ─────────────────────────────
    async asignarEquiposPartido(idPartido, dto) {
        const { equipo_local, equipo_visitante } = dto;
        console.log(equipo_local, equipo_visitante);
        const idEquipoLocal = await Equipo_1.default.findOne({ clave_organizacion: equipo_local?.id_equipo });
        const idEquipoVisitante = await Equipo_1.default.findOne({ clave_organizacion: equipo_visitante?.id_equipo });
        await Partido_1.default.findByIdAndUpdate(idPartido, {
            $set: {
                'equipos.local.id_equipo': equipo_local
                    ? new mongoose_1.Types.ObjectId(idEquipoLocal?._id.toString())
                    : null,
                'equipos.local.nombre': idEquipoLocal?.nombre_equipo ?? 'BYE',
                'equipos.visitante.id_equipo': equipo_visitante
                    ? new mongoose_1.Types.ObjectId(idEquipoVisitante?._id.toString())
                    : null,
                'equipos.visitante.nombre': idEquipoVisitante?.nombre_equipo ?? 'BYE',
            },
        });
        const bracket = await BracketTorneo_1.default.findOne({
            'rondas.partidos.id_partido': new mongoose_1.Types.ObjectId(idPartido),
        });
        if (!bracket)
            throw new Error('Bracket no encontrado para este partido');
        for (const ronda of bracket.rondas) {
            const partido = ronda.partidos.find((p) => p.id_partido?.toString() === idPartido);
            if (partido) {
                partido.equipo_local = equipo_local?.id_equipo ?? undefined;
                partido.equipo_visitante = equipo_visitante?.id_equipo ?? undefined;
                break;
            }
        }
        await bracket.save();
        // BYE → el otro equipo pasa automático
        if (!equipo_local || !equipo_visitante) {
            const ganador = (equipo_local ?? equipo_visitante);
            await this._propagarGanador(idPartido, ganador);
        }
    }
    // ─── 4. ASIGNAR RECURSOS A UN PARTIDO ────────────────────────────
    async asignarRecursosPartido(idPartido, dto) {
        await Partido_1.default.findByIdAndUpdate(idPartido, {
            $set: {
                'arbitraje.id_arbitro_principal': new mongoose_1.Types.ObjectId(dto.id_arbitro),
                'cancha.id_cancha': new mongoose_1.Types.ObjectId(dto.id_cancha),
                'cancha.nombre': dto.nombre_cancha,
                'cancha.direccion': dto.direccion_cancha,
                'horarios.programado.fecha': dto.fecha,
                'horarios.programado.hora_inicio': dto.hora_inicio,
                'horarios.programado.hora_termino': dto.hora_termino,
            },
        });
    }
    // ─── 5. EQUIPOS DISPONIBLES PARA UNA RONDA ───────────────────────
    async obtenerEquiposDisponibles(idLiga, idCategoria, numeroRonda) {
        const bracket = await BracketTorneo_1.default.findOne({
            id_liga: new mongoose_1.Types.ObjectId(idLiga),
            id_categoria: idCategoria,
        });
        if (!bracket)
            return [];
        const ronda = bracket.rondas.find((r) => r.numero_ronda === numeroRonda);
        if (!ronda)
            return [];
        const asignados = new Set();
        for (const p of ronda.partidos) {
            if (p.equipo_local)
                asignados.add(p.equipo_local);
            if (p.equipo_visitante)
                asignados.add(p.equipo_visitante);
        }
        // ── Ronda 1: equipos inscritos en la liga ──
        if (numeroRonda === 1) {
            const liga = await Liga_1.default.findById(idLiga);
            if (!liga)
                return [];
            const equiposInscritos = liga.equipos_inscritos ?? [];
            // Usar el service para obtener solo equipos con jugadores en la categoría
            const equiposConJugadores = await equiposCategoria_service_1.default.obtenerEquiposReducidosPorCategoriaEnLiga(idCategoria, equiposInscritos, 1);
            // Construir mapa clave_organizacion → nombre
            const nombresMap = new Map();
            for (const eq of equiposConJugadores) {
                nombresMap.set(eq.clave_organizacion, eq.nombre_equipo);
            }
            return equiposConJugadores
                .filter((eq) => !asignados.has(eq.clave_organizacion))
                .map((eq) => ({
                id_equipo: eq.clave_organizacion,
                nombre: eq.nombre_equipo,
                origen: 'inscrito',
            }));
        }
        // ── Rondas siguientes: ganadores de ronda anterior ──
        const rondaAnterior = bracket.rondas.find((r) => r.numero_ronda === numeroRonda - 1);
        if (!rondaAnterior)
            return [];
        const ganadoresIds = rondaAnterior.partidos
            .filter((p) => p.ganador)
            .map((p) => p.ganador);
        // Reusar el service para resolver nombres de ganadores
        const equiposGanadores = await equiposCategoria_service_1.default.obtenerEquiposReducidosPorCategoriaEnLiga(idCategoria, ganadoresIds, 7);
        const nombresMap = new Map();
        for (const eq of equiposGanadores) {
            nombresMap.set(eq.clave_organizacion, eq.nombre_equipo);
        }
        const disponibles = [];
        for (let i = 0; i < rondaAnterior.partidos.length; i++) {
            const p = rondaAnterior.partidos[i];
            if (p.ganador && !asignados.has(p.ganador)) {
                disponibles.push({
                    id_equipo: p.ganador,
                    nombre: nombresMap.get(p.ganador) ?? p.ganador,
                    origen: `Ganador R${numeroRonda - 1} P${i + 1}`,
                });
            }
            else if (!p.ganador) {
                disponibles.push({
                    id_equipo: `GANADOR_R${numeroRonda - 1}_P${i + 1}`,
                    nombre: `Ganador Ronda ${numeroRonda - 1} Partido ${i + 1}`,
                    origen: 'pendiente',
                });
            }
        }
        return disponibles.filter((d) => !asignados.has(d.id_equipo));
    }
    // ─── 6. HOOK: Verificar y avanzar ronda al cerrar acta ───────────
    async verificarYAvanzarSiCompleta(idPartido) {
        const bracket = await BracketTorneo_1.default.findOne({
            'rondas.partidos.id_partido': new mongoose_1.Types.ObjectId(idPartido),
        });
        if (!bracket)
            return;
        let rondaConPartido;
        for (const ronda of bracket.rondas) {
            if (ronda.partidos.some((p) => p.id_partido?.toString() === idPartido)) {
                rondaConPartido = ronda;
                break;
            }
        }
        if (!rondaConPartido)
            return;
        const ids = rondaConPartido.partidos
            .filter((p) => p.id_partido)
            .map((p) => p.id_partido);
        const partidos = await Partido_1.default.find({ _id: { $in: ids } });
        const rondaCompleta = partidos.every((p) => p.estado === 'finalizado' && p.acta_cerrada);
        if (!rondaCompleta)
            return;
        for (let i = 0; i < rondaConPartido.partidos.length; i++) {
            const pb = rondaConPartido.partidos[i];
            const partido = partidos.find((p) => p._id.toString() === pb.id_partido?.toString());
            if (!partido)
                continue;
            const ganador = partido.resultado.goles_local >= partido.resultado.goles_visitante
                ? { id_equipo: partido.equipos.local.id_equipo.toString(), nombre: partido.equipos.local.nombre }
                : { id_equipo: partido.equipos.visitante.id_equipo.toString(), nombre: partido.equipos.visitante.nombre };
            await this._propagarGanador(pb.id_partido.toString(), ganador);
        }
        rondaConPartido.estado = 'completada';
        await bracket.save();
    }
    // ─── PRIVADO: Propagar ganador al siguiente partido ───────────────
    async _propagarGanador(idPartido, ganador) {
        const bracket = await BracketTorneo_1.default.findOne({
            'rondas.partidos.id_partido': new mongoose_1.Types.ObjectId(idPartido),
        });
        if (!bracket)
            return;
        let rondaActualNum = 0;
        let posicionActual = 0;
        for (const ronda of bracket.rondas) {
            const idx = ronda.partidos.findIndex((p) => p.id_partido?.toString() === idPartido);
            if (idx !== -1) {
                rondaActualNum = ronda.numero_ronda;
                posicionActual = idx;
                ronda.partidos[idx].ganador = ganador.id_equipo;
                break;
            }
        }
        const siguienteRonda = bracket.rondas.find((r) => r.numero_ronda === rondaActualNum + 1);
        if (!siguienteRonda) {
            bracket.estado = 'finalizado';
            bracket.campeon = ganador.id_equipo;
            await bracket.save();
            return;
        }
        const partidoDestino = siguienteRonda.partidos.find((p) => (p.origen_local?.numero_ronda === rondaActualNum &&
            p.origen_local?.posicion === posicionActual) ||
            (p.origen_visitante?.numero_ronda === rondaActualNum &&
                p.origen_visitante?.posicion === posicionActual));
        if (!partidoDestino) {
            await bracket.save();
            return;
        }
        const esLocal = partidoDestino.origen_local?.posicion === posicionActual &&
            partidoDestino.origen_local?.numero_ronda === rondaActualNum;
        if (esLocal) {
            partidoDestino.equipo_local = ganador.id_equipo;
        }
        else {
            partidoDestino.equipo_visitante = ganador.id_equipo;
        }
        // Si ya tiene ambos equipos y no tiene partido en BD → crear partido vacío
        if (partidoDestino.equipo_local &&
            partidoDestino.equipo_visitante &&
            !partidoDestino.id_partido) {
            const posIdx = siguienteRonda.partidos.indexOf(partidoDestino);
            const idNuevo = await this._crearUnPartidoVacio(bracket.id_liga.toString(), bracket.id_categoria, siguienteRonda.numero_ronda, posIdx, bracket._id.toString());
            partidoDestino.id_partido = idNuevo;
            await Partido_1.default.findByIdAndUpdate(idNuevo, {
                $set: {
                    'equipos.local.id_equipo': new mongoose_1.Types.ObjectId(partidoDestino.equipo_local),
                    'equipos.local.nombre': ganador.nombre,
                    'equipos.visitante.id_equipo': new mongoose_1.Types.ObjectId(partidoDestino.equipo_visitante),
                    'equipos.visitante.nombre': 'Por definir',
                },
            });
        }
        await bracket.save();
    }
    // ─── PRIVADO: Crear partidos vacíos para una ronda ───────────────
    // idsCreados se llena por referencia para permitir rollback externo
    async _crearPartidosVacios(idLiga, idCategoria, ronda, idBracket, idsCreados = []) {
        for (let i = 0; i < ronda.partidos.length; i++) {
            const id = await this._crearUnPartidoVacio(idLiga, idCategoria, ronda.numero_ronda, i, idBracket);
            idsCreados.push(id); // acumula para rollback
        }
        return idsCreados;
    }
    async _crearUnPartidoVacio(idLiga, idCategoria, numeroRonda, posicion, idBracket) {
        const partido = await Partido_1.default.create({
            codigo_unico: `TRN-${idLiga.slice(-4)}-R${numeroRonda}-P${posicion}-${Date.now()}`,
            id_liga: new mongoose_1.Types.ObjectId(idLiga),
            id_categoria: idCategoria,
            id_bracket: new mongoose_1.Types.ObjectId(idBracket),
            equipos: {
                local: { id_equipo: new mongoose_1.Types.ObjectId(), nombre: 'Por asignar', alineacion_titular: [], suplentes: [] },
                visitante: { id_equipo: new mongoose_1.Types.ObjectId(), nombre: 'Por asignar', alineacion_titular: [], suplentes: [] },
            },
            eventos: [],
            resultado: { goles_local: 0, goles_visitante: 0 },
            arbitraje: {
                id_arbitro_principal: new mongoose_1.Types.ObjectId(),
                arbitros_asistentes: [],
            },
            cancha: {
                id_cancha: new mongoose_1.Types.ObjectId(),
                nombre: 'Por asignar',
                direccion: 'Por asignar',
            },
            horarios: {
                programado: {
                    fecha: new Date(),
                    hora_inicio: '00:00',
                    hora_termino: '00:00',
                },
            },
            estado: 'programado',
            acta_cerrada: false,
            confirmaciones: {
                arbitro_principal: false,
                capitan_local: false,
                capitan_visitante: false,
            },
        });
        return partido._id;
    }
    // ─── PRIVADO: Generadores ─────────────────────────────────────────
    _generarEstructuraBracket(numEquipos) {
        const numRondas = Math.log2(numEquipos);
        const rondas = [];
        const nombres = {
            2: 'Final',
            4: 'Semifinal',
            8: 'Cuartos de Final',
            16: 'Octavos de Final',
            32: 'Dieciseisavos de Final',
        };
        for (let r = 1; r <= numRondas; r++) {
            const numPartidos = numEquipos / Math.pow(2, r);
            const equiposEnRonda = numEquipos / Math.pow(2, r - 1);
            const nombre = nombres[equiposEnRonda] ?? `Ronda ${r}`;
            const partidos = Array.from({ length: numPartidos }, (_, pos) => ({
                posicion: pos,
                origen_local: r > 1 ? { numero_ronda: r - 1, posicion: pos * 2 } : undefined,
                origen_visitante: r > 1 ? { numero_ronda: r - 1, posicion: pos * 2 + 1 } : undefined,
            }));
            rondas.push({ numero_ronda: r, nombre, partidos, estado: 'pendiente' });
        }
        return rondas;
    }
    _siguientePotencia2(n) {
        let p = 1;
        while (p < n)
            p *= 2;
        return p;
    }
}
exports.TorneoService = TorneoService;
exports.torneoService = new TorneoService();
