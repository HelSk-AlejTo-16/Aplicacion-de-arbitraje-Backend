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
class TorneoService {
    // ─── 1. CREAR BRACKETS VACÍOS ─────────────────────────────────────
    async crearBracketsVacios(idLiga, categorias) {
        const resultados = [];
        for (const cat of categorias) {
            // Idempotente: si ya existe, retornar el existente
            const existente = await BracketTorneo_1.default.findOne({
                id_liga: new mongoose_1.Types.ObjectId(idLiga),
                id_categoria: cat.id_categoria,
            });
            if (existente) {
                resultados.push(existente);
                continue;
            }
            // IDs de partidos creados en esta iteración para rollback
            const idsPartidosCreados = [];
            let idBracketCreado = null;
            try {
                const tamano = this._siguientePotencia2(cat.num_equipos);
                const rondas = this._generarEstructuraBracket(tamano);
                rondas[0].estado = 'en_curso';
                // PASO 1: Crear el bracket vacío primero (sin partidos)
                const bracket = await BracketTorneo_1.default.create({
                    id_liga: new mongoose_1.Types.ObjectId(idLiga),
                    id_categoria: cat.id_categoria,
                    rondas,
                    estado: 'en_curso',
                });
                idBracketCreado = bracket._id;
                // PASO 2: Crear partidos vacíos pasando el id del bracket ya existente
                const idsPartidos = await this._crearPartidosVacios(idLiga, cat.id_categoria, rondas[0], idBracketCreado.toString(), idsPartidosCreados);
                // PASO 3: Actualizar el bracket con los ids de los partidos
                bracket.rondas[0].partidos = bracket.rondas[0].partidos.map((p, i) => ({
                    ...p,
                    id_partido: idsPartidos[i],
                }));
                await bracket.save();
                resultados.push(bracket);
            }
            catch (error) {
                // ── ROLLBACK: eliminar todo lo creado en esta iteración ──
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
    async obtenerBracket(idLiga, idCategoria) {
        return BracketTorneo_1.default.findOne({
            id_liga: new mongoose_1.Types.ObjectId(idLiga),
            id_categoria: idCategoria,
        });
    }
    // ─── 3. ASIGNAR EQUIPOS A UN PARTIDO ─────────────────────────────
    async asignarEquiposPartido(idPartido, dto) {
        const { equipo_local, equipo_visitante } = dto;
        console.log(equipo_local, equipo_visitante);
        const idEquipoLocal = await Equipo_1.default.findOne({ clave_organizacion: equipo_local?.id_equipo });
        const idEquipoVisitante = await Equipo_1.default.findOne({ clave_organizacion: equipo_visitante?.id_equipo });
        console.log('ID Equipo Local:', idEquipoLocal?._id.toString(), 'ID Equipo Visitante:', idEquipoVisitante?._id.toString());
        console.log('Equipo Local:', idEquipoLocal?.nombre_equipo, 'Equipo Visitante:', idEquipoVisitante?.nombre_equipo);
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
        // Equipos ya asignados en esta ronda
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
            const partidos = await Partido_1.default.find({
                id_liga: new mongoose_1.Types.ObjectId(idLiga),
                id_categoria: idCategoria,
            }).select('equipos');
            const nombresMap = new Map();
            for (const p of partidos) {
                if (p.equipos?.local?.id_equipo) {
                    nombresMap.set(p.equipos.local.id_equipo.toString(), p.equipos.local.nombre);
                }
                if (p.equipos?.visitante?.id_equipo) {
                    nombresMap.set(p.equipos.visitante.id_equipo.toString(), p.equipos.visitante.nombre);
                }
            }
            return (liga.equipos_inscritos ?? [])
                .filter((id) => !asignados.has(id))
                .map((id) => ({
                id_equipo: id,
                nombre: nombresMap.get(id) ?? id,
                origen: 'inscrito',
            }));
        }
        // ── Rondas siguientes: ganadores de ronda anterior ──
        const rondaAnterior = bracket.rondas.find((r) => r.numero_ronda === numeroRonda - 1);
        if (!rondaAnterior)
            return [];
        const disponibles = [];
        for (let i = 0; i < rondaAnterior.partidos.length; i++) {
            const p = rondaAnterior.partidos[i];
            if (p.ganador && !asignados.has(p.ganador)) {
                const partido = p.id_partido
                    ? await Partido_1.default.findById(p.id_partido).select('equipos')
                    : null;
                let nombre = p.ganador;
                if (partido) {
                    nombre = partido.equipos.local.id_equipo.toString() === p.ganador
                        ? partido.equipos.local.nombre
                        : partido.equipos.visitante.nombre;
                }
                disponibles.push({
                    id_equipo: p.ganador,
                    nombre,
                    origen: `Ganador R${numeroRonda - 1} P${i + 1}`,
                });
            }
            else if (!p.ganador) {
                disponibles.push({
                    id_equipo: `GANADOR_R${numeroRonda - 1}_P${i}`,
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
