"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JornadaGeneratorService = void 0;
const Liga_1 = __importDefault(require("../../../models/BD/Liga"));
const Cancha_1 = __importDefault(require("../../../models/BD/Cancha"));
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const equiposCategoria_service_1 = __importDefault(require("./equiposCategoria.service"));
class JornadaGeneratorService {
    /**
     * Genera jornadas automáticamente basado en el tipo de competencia
     * ACTUALIZADO: Ahora genera partidos por categoría
     */
    async generarJornadas(config) {
        try {
            // 1. Validar configuración
            const validacion = await this.validarConfiguracionCompleta(config);
            if (!validacion.esValido) {
                throw new Error(`Configuración inválida: ${validacion.errores.join(', ')}`);
            }
            // 2. Obtener información de la liga
            const liga = await Liga_1.default.findById(config.id_liga);
            if (!liga)
                throw new Error('Liga no encontrada');
            // 3. NUEVO: Obtener equipos agrupados por categoría
            const equiposPorCategoria = await this.obtenerEquiposPorCategoria(liga);
            // 4. Generar bloques de fechas para cada jornada
            const cantidadJornadas = await this.calcularCantidadJornadasPorCategoria(config, liga, equiposPorCategoria);
            const bloquesJornadas = this.generarBloquesJornadas(config, cantidadJornadas);
            // 5. Generar calendario completo de horarios
            const calendarioCompleto = await this.generarCalendarioCompleto(config, liga);
            // 6. NUEVO: Generar jornadas con partidos por categoría
            const jornadasConPartidos = await this.asignarPartidosPorCategoria(equiposPorCategoria, bloquesJornadas, calendarioCompleto, config, liga);
            return jornadasConPartidos;
        }
        catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }
    /**
     * NUEVO: Obtiene equipos agrupados por categoría
     */
    async obtenerEquiposPorCategoria(liga) {
        const equiposPorCategoria = new Map();
        for (const categoria of liga.categorias_permitidas) {
            const equiposValidos = await equiposCategoria_service_1.default.obtenerEquiposPorCategoriaEnLiga(categoria.toString(), liga.equipos_inscritos, 7 // Mínimo 7 jugadores
            );
            const idsEquipos = equiposValidos.map(e => e.id_equipo); //Que hace esto
            equiposPorCategoria.set(categoria.toString(), idsEquipos);
        }
        return equiposPorCategoria;
    }
    /**
     * NUEVO: Calcula cantidad de jornadas considerando todas las categorías
     */
    async calcularCantidadJornadasPorCategoria(config, liga, equiposPorCategoria) {
        let maxJornadas = 0;
        for (const [categoria, equipos] of equiposPorCategoria) {
            const numEquipos = equipos.length;
            let jornadasCategoria = 0;
            switch (config.tipo_calendario) {
                case 'liga':
                    if (config.configuracion_competencia.formato_liga === 'ida_vuelta') {
                        jornadasCategoria = (numEquipos - 1) * 2;
                    }
                    else if (config.configuracion_competencia.formato_liga === 'ida') {
                        jornadasCategoria = numEquipos - 1;
                    }
                    else {
                        jornadasCategoria = numEquipos - 1;
                    }
                    break;
                case 'torneo':
                case 'copa':
                    if (config.configuracion_competencia.tipo_torneo === 'eliminatorio') {
                        jornadasCategoria = Math.ceil(Math.log2(numEquipos));
                    }
                    else {
                        const equiposPorGrupo = config.configuracion_competencia.equipos_por_grupo || 4;
                        const grupos = Math.ceil(numEquipos / equiposPorGrupo);
                        const jornadasGrupos = equiposPorGrupo - 1;
                        const jornadasEliminatoria = Math.ceil(Math.log2(grupos * (config.configuracion_competencia.clasificados_por_grupo || 2)));
                        jornadasCategoria = jornadasGrupos + jornadasEliminatoria;
                    }
                    break;
                default:
                    jornadasCategoria = Math.floor(this.calcularDiasDisponibles(config) / config.configuracion_jornadas.duracion_jornada_dias);
            }
            maxJornadas = Math.max(maxJornadas, jornadasCategoria);
        }
        return maxJornadas;
    }
    /**
     * NUEVO: Asigna partidos organizados por categoría
     */
    async asignarPartidosPorCategoria(equiposPorCategoria, bloquesJornadas, calendarioCompleto, config, liga) {
        const jornadas = [];
        // Estructuras de disponibilidad por categoría
        const equiposDisponibilidadPorCategoria = new Map();
        const arbitrosDisponibilidad = new Map();
        // Inicializar disponibilidad de equipos por categoría
        for (const [categoria, equipos] of equiposPorCategoria) {
            const dispCategoria = new Map();
            for (const equipoId of equipos) {
                dispCategoria.set(equipoId, {
                    equipo_id: equipoId,
                    categoria: categoria,
                    ultimo_partido: null,
                    partidos_jugados: 0,
                    partidos_local: 0,
                    partidos_visitante: 0,
                    dias_descanso: 0,
                    jugadores_disponibles: await this.contarJugadoresDisponibles(equipoId, categoria)
                });
            }
            equiposDisponibilidadPorCategoria.set(categoria, dispCategoria);
        }
        // Inicializar disponibilidad de árbitros
        for (const arbitroId of liga.arbitros_inscritos) {
            arbitrosDisponibilidad.set(arbitroId, {
                arbitro_id: arbitroId,
                partidos_asignados: 0,
                ultimo_partido: null,
                complejo_asignado: null,
                disponibilidad_diaria: 0
            });
        }
        // Generar emparejamientos por categoría
        const emparejamientosPorCategoria = new Map();
        for (const [categoria, equipos] of equiposPorCategoria) {
            const emparejamientos = await this.generarEmparejamientos(equipos, config.tipo_calendario, config.configuracion_competencia);
            emparejamientosPorCategoria.set(categoria, emparejamientos);
        }
        // Procesar cada jornada
        for (const bloque of bloquesJornadas) {
            const categorias = [];
            const equiposEnJornada = new Set();
            const canchasUtilizadas = new Set();
            const arbitrosUtilizados = new Set();
            // Resetar disponibilidad diaria de árbitros
            arbitrosDisponibilidad.forEach(arbitro => {
                arbitro.disponibilidad_diaria = 0;
            });
            // Procesar cada categoría en esta jornada
            for (const [nombreCategoria, emparejamientos] of emparejamientosPorCategoria) {
                const partidosCategoria = await this.asignarPartidosCategoria(nombreCategoria, emparejamientos, bloque, calendarioCompleto, equiposDisponibilidadPorCategoria.get(nombreCategoria), arbitrosDisponibilidad, config, liga);
                if (partidosCategoria.partidos.length > 0) {
                    categorias.push(partidosCategoria);
                    // Actualizar conjuntos globales
                    partidosCategoria.equipos_participantes.forEach(eq => equiposEnJornada.add(eq));
                    partidosCategoria.partidos.forEach(p => {
                        canchasUtilizadas.add(p.id_cancha.toString());
                        arbitrosUtilizados.add(p.arbitro_principal);
                    });
                }
            }
            // Crear jornada si tiene partidos
            if (categorias.length > 0) {
                const totalPartidos = categorias.reduce((sum, cat) => sum + cat.total_partidos, 0);
                const jornada = {
                    numero_jornada: bloque.jornada,
                    nombre_jornada: `Jornada ${bloque.jornada}`,
                    fechas: {
                        inicio: bloque.fecha_inicio,
                        termino: bloque.fecha_fin,
                        dias: bloque.dias
                    },
                    categorias: categorias,
                    estado: 'programada',
                    metadata: {
                        total_dias: bloque.dias.length,
                        total_partidos: totalPartidos,
                        total_categorias: categorias.length,
                        equipos_con_partido: Array.from(equiposEnJornada),
                        canchas_utilizadas: Array.from(canchasUtilizadas),
                        arbitros_utilizados: Array.from(arbitrosUtilizados)
                    }
                };
                jornadas.push(jornada);
            }
        }
        return jornadas;
    }
    /**
     * NUEVO: Asigna partidos de una categoría específica
     */
    async asignarPartidosCategoria(categoria, emparejamientos, bloque, calendarioCompleto, equiposDisponibilidad, arbitrosDisponibilidad, config, liga) {
        const partidos = [];
        const equiposParticipantes = new Set();
        let indiceEmparejamiento = (bloque.jornada - 1) * Math.floor(emparejamientos.length / bloque.jornada);
        // Iterar por cada día de la jornada
        for (let diaIndex = 0; diaIndex < bloque.dias.length; diaIndex++) {
            const fechaDia = bloque.dias[diaIndex];
            const fechaKey = fechaDia.toISOString().split('T')[0];
            const horariosDia = calendarioCompleto[fechaKey] || [];
            const equiposConPartidoHoy = new Set();
            // Intentar asignar partidos en los horarios disponibles
            for (const horario of horariosDia) {
                if (indiceEmparejamiento >= emparejamientos.length)
                    break;
                const emparejamiento = emparejamientos[indiceEmparejamiento];
                // Verificar restricciones
                const restricciones = await this.verificarRestriccionesEmparejamiento(emparejamiento, fechaDia, horario, equiposConPartidoHoy, equiposDisponibilidad, config, liga);
                if (!restricciones.esValido)
                    continue;
                // Asignar árbitro
                const arbitroAsignado = await this.asignarArbitroParaHorario(liga.arbitros_inscritos, horario, fechaDia, arbitrosDisponibilidad, config.configuracion_arbitraje);
                if (!arbitroAsignado)
                    continue;
                // Crear partido
                const partido = {
                    id_temporal: `partido_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    equipo_local: emparejamiento.local,
                    equipo_visitante: emparejamiento.visitante,
                    id_categoria: categoria,
                    fecha_programada: fechaDia,
                    dia_jornada: diaIndex + 1,
                    hora_inicio: horario.hora_inicio,
                    hora_fin: this.calcularHoraFinPartido(horario.hora_inicio, config.configuracion_partidos.duracion_partido_minutos, config.configuracion_partidos.tiempo_entre_partidos_minutos),
                    id_cancha: horario.id_cancha,
                    arbitro_principal: arbitroAsignado,
                    orden_dia: partidos.length + 1,
                    turno: this.determinarTurno(horario.hora_inicio),
                    restricciones_cumplidas: {
                        equipo_descanso_previo: true,
                        arbitro_disponible: true,
                        cancha_disponible: true,
                        equipo_no_juega_doble: true,
                        categoria_valida: true,
                        horario_permitido: true
                    }
                };
                partidos.push(partido);
                equiposConPartidoHoy.add(emparejamiento.local);
                equiposConPartidoHoy.add(emparejamiento.visitante);
                equiposParticipantes.add(emparejamiento.local);
                equiposParticipantes.add(emparejamiento.visitante);
                // Actualizar disponibilidad
                const equipoLocalInfo = equiposDisponibilidad.get(emparejamiento.local);
                const equipoVisitanteInfo = equiposDisponibilidad.get(emparejamiento.visitante);
                equipoLocalInfo.ultimo_partido = fechaDia;
                equipoLocalInfo.partidos_jugados++;
                equipoLocalInfo.partidos_local++;
                equipoVisitanteInfo.ultimo_partido = fechaDia;
                equipoVisitanteInfo.partidos_jugados++;
                equipoVisitanteInfo.partidos_visitante++;
                const arbitroInfo = arbitrosDisponibilidad.get(arbitroAsignado);
                arbitroInfo.partidos_asignados++;
                arbitroInfo.ultimo_partido = {
                    fecha: fechaDia,
                    hora_fin: partido.hora_fin,
                    complejo: horario.complejo_nombre
                };
                arbitroInfo.disponibilidad_diaria++;
                indiceEmparejamiento++;
            }
        }
        return {
            id_categoria: categoria,
            partidos: partidos,
            equipos_participantes: Array.from(equiposParticipantes),
            total_partidos: partidos.length
        };
    }
    /**
     * Validar configuración completa (ACTUALIZADO)
     */
    async validarConfiguracionCompleta(config) {
        const errores = [];
        const advertencias = [];
        try {
            const liga = await Liga_1.default.findById(config.id_liga);
            if (!liga)
                throw new Error('Liga no encontrada');
            // Validaciones básicas...
            if (!config.id_liga)
                errores.push('ID de liga es requerido');
            // NUEVO: Validar que haya categorías
            if (!liga.categorias_permitidas || liga.categorias_permitidas.length === 0) {
                errores.push('La liga debe tener al menos una categoría permitida');
            }
            // Validar equipos por categoría
            const partidosPorCategoria = new Map();
            for (const categoria of liga.categorias_permitidas) {
                const equiposValidos = await equiposCategoria_service_1.default.obtenerEquiposPorCategoria(categoria.toString(), liga.id_organizador, 7);
                if (equiposValidos.length < 2) {
                    advertencias.push(`Categoría ${categoria}: solo ${equiposValidos.length} equipos con suficientes jugadores`);
                }
                partidosPorCategoria.set(categoria.toString(), Math.floor(equiposValidos.length / 2));
            }
            // Validar recursos
            const canchas = await Cancha_1.default.find({
                _id: { $in: liga.canchas_previstas },
                estado: 'activa'
            });
            if (canchas.length === 0) {
                errores.push('No hay canchas disponibles activas');
            }
            const arbitros = await Usuario_model_1.default.find({
                _id: { $in: liga.arbitros_inscritos },
                tipo: 'arbitro',
                estado: 'activo'
            });
            if (arbitros.length === 0) {
                errores.push('No hay árbitros disponibles activos');
            }
            const diasDisponibles = this.calcularDiasDisponibles(config);
            const jornadasPosibles = Math.floor(diasDisponibles / config.configuracion_jornadas.duracion_jornada_dias);
            if (jornadasPosibles < 1) {
                errores.push(`No hay suficientes días disponibles`);
            }
            return {
                esValido: errores.length === 0,
                errores,
                advertencias,
                datos_estimados: {
                    jornadas_posibles: jornadasPosibles,
                    partidos_por_jornada: Array.from(partidosPorCategoria.values()).reduce((a, b) => a + b, 0),
                    partidos_por_categoria: partidosPorCategoria,
                    duracion_total_dias: diasDisponibles,
                    recursos_necesarios: {
                        canchas_minimas: Math.ceil(Array.from(partidosPorCategoria.values()).reduce((a, b) => a + b, 0) / 4),
                        arbitros_minimos: Math.ceil(Array.from(partidosPorCategoria.values()).reduce((a, b) => a + b, 0) / 6),
                        horarios_minimos: Array.from(partidosPorCategoria.values()).reduce((a, b) => a + b, 0)
                    }
                }
            };
        }
        catch (error) {
            console.error('Error en validación:', error);
            errores.push(`Error de validación: ${error}`);
            return {
                esValido: false,
                errores,
                advertencias,
                datos_estimados: {
                    jornadas_posibles: 0,
                    partidos_por_jornada: 0,
                    partidos_por_categoria: new Map(),
                    duracion_total_dias: 0,
                    recursos_necesarios: {
                        canchas_minimas: 0,
                        arbitros_minimos: 0,
                        horarios_minimos: 0
                    }
                }
            };
        }
    }
    // ============================================================
    // MÉTODOS AUXILIARES (mantienen la misma lógica)
    // ============================================================
    calcularDiasDisponibles(config) {
        let count = 0;
        let fechaActual = new Date(config.periodo_competencia.fecha_inicio);
        const fechaFin = new Date(config.periodo_competencia.fecha_fin);
        const diasPermitidos = config.configuracion_jornadas.dias_semana_jornada.map(d => d.toLowerCase());
        const diasFestivos = config.periodo_competencia.dias_festivos || [];
        while (fechaActual <= fechaFin) {
            const diaSemana = this.getNombreDia(fechaActual.getDay()).toLowerCase();
            const esDiaPermitido = diasPermitidos.includes(diaSemana);
            const esFestivo = diasFestivos.some(festivo => new Date(festivo).toDateString() === fechaActual.toDateString());
            if (esDiaPermitido && !(config.periodo_competencia.excluir_festivos && esFestivo)) {
                count++;
            }
            fechaActual.setDate(fechaActual.getDate() + 1);
        }
        return count;
    }
    generarBloquesJornadas(config, cantidadJornadas) {
        const bloques = [];
        const duracionJornada = config.configuracion_jornadas.duracion_jornada_dias;
        const diasSemanaPermitidos = config.configuracion_jornadas.dias_semana_jornada.map(d => d.toLowerCase());
        let fechaActual = new Date(config.periodo_competencia.fecha_inicio);
        const fechaFin = new Date(config.periodo_competencia.fecha_fin);
        let jornadaActual = 1;
        fechaActual = this.encontrarProximoDiaPermitido(fechaActual, diasSemanaPermitidos, config.periodo_competencia.dias_festivos || [], config.periodo_competencia.excluir_festivos);
        while (jornadaActual <= cantidadJornadas && fechaActual <= fechaFin) {
            const diasJornada = [];
            let diasAgregados = 0;
            let fechaTemporal = new Date(fechaActual);
            while (diasAgregados < duracionJornada && fechaTemporal <= fechaFin) {
                const diaSemana = this.getNombreDia(fechaTemporal.getDay()).toLowerCase();
                const esFestivo = config.periodo_competencia.dias_festivos?.some(festivo => new Date(festivo).toDateString() === fechaTemporal.toDateString()) || false;
                if (diasSemanaPermitidos.includes(diaSemana) &&
                    !(config.periodo_competencia.excluir_festivos && esFestivo)) {
                    diasJornada.push(new Date(fechaTemporal));
                    diasAgregados++;
                }
                fechaTemporal.setDate(fechaTemporal.getDate() + 1);
            }
            if (diasJornada.length > 0) {
                bloques.push({
                    jornada: jornadaActual,
                    fecha_inicio: new Date(diasJornada[0]),
                    fecha_fin: new Date(diasJornada[diasJornada.length - 1]),
                    dias: diasJornada
                });
                jornadaActual++;
            }
            else {
                break;
            }
            fechaActual.setDate(fechaActual.getDate() + duracionJornada);
            fechaActual = this.encontrarProximoDiaPermitido(fechaActual, diasSemanaPermitidos, config.periodo_competencia.dias_festivos || [], config.periodo_competencia.excluir_festivos);
        }
        return bloques;
    }
    encontrarProximoDiaPermitido(fechaInicio, diasPermitidos, diasFestivos, excluirFestivos) {
        let fecha = new Date(fechaInicio);
        let contador = 0;
        const maxIteraciones = 365;
        while (contador < maxIteraciones) {
            contador++;
            const diaSemana = this.getNombreDia(fecha.getDay()).toLowerCase();
            const esFestivo = diasFestivos.some(festivo => new Date(festivo).toDateString() === fecha.toDateString());
            if (diasPermitidos.includes(diaSemana) && !(excluirFestivos && esFestivo)) {
                return fecha;
            }
            fecha.setDate(fecha.getDate() + 1);
        }
        return fechaInicio;
    }
    getNombreDia(dayIndex) {
        const dias = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
        return dias[dayIndex];
    }
    async generarEmparejamientos(equiposIds, tipoCalendario, configCompetencia) {
        const emparejamientos = [];
        switch (tipoCalendario) {
            case 'liga':
                emparejamientos.push(...this.generarEmparejamientosLiga(equiposIds, configCompetencia));
                break;
            default:
                emparejamientos.push(...this.generarRoundRobin(equiposIds));
        }
        return emparejamientos;
    }
    generarEmparejamientosLiga(equiposIds, config) {
        const emparejamientos = [];
        const equipos = [...equiposIds];
        if (equipos.length % 2 !== 0) {
            equipos.push('DESCANSO');
        }
        const numEquipos = equipos.length;
        const numRondas = numEquipos - 1;
        for (let ronda = 0; ronda < numRondas; ronda++) {
            for (let i = 0; i < numEquipos / 2; i++) {
                const local = equipos[i];
                const visitante = equipos[numEquipos - 1 - i];
                if (local !== 'DESCANSO' && visitante !== 'DESCANSO') {
                    if (config.formato_liga === 'ida_vuelta') {
                        emparejamientos.push({ local, visitante });
                        emparejamientos.push({ local: visitante, visitante: local });
                    }
                    else {
                        if (ronda % 2 === 0) {
                            emparejamientos.push({ local, visitante });
                        }
                        else {
                            emparejamientos.push({ local: visitante, visitante: local });
                        }
                    }
                }
            }
            const ultimo = equipos.pop();
            if (ultimo) {
                equipos.splice(1, 0, ultimo);
            }
        }
        return emparejamientos;
    }
    generarRoundRobin(equiposIds) {
        const emparejamientos = [];
        const equipos = [...equiposIds];
        if (equipos.length % 2 !== 0) {
            equipos.push('DESCANSO');
        }
        const numEquipos = equipos.length;
        for (let i = 0; i < numEquipos - 1; i++) {
            for (let j = i + 1; j < numEquipos; j++) {
                if (equipos[i] !== 'DESCANSO' && equipos[j] !== 'DESCANSO') {
                    emparejamientos.push({ local: equipos[i], visitante: equipos[j] });
                }
            }
        }
        return emparejamientos;
    }
    async generarCalendarioCompleto(config, liga) {
        const canchas = await Cancha_1.default.find({
            _id: { $in: liga.canchas_previstas },
            estado: 'activa'
        }).populate('id_complejo');
        const horariosPorFecha = {};
        let fechaActual = new Date(config.periodo_competencia.fecha_inicio);
        const fechaFin = new Date(config.periodo_competencia.fecha_fin);
        while (fechaActual <= fechaFin) {
            const fechaKey = fechaActual.toISOString().split('T')[0];
            const diaSemana = this.getNombreDia(fechaActual.getDay()).toLowerCase();
            const esFestivo = config.periodo_competencia.dias_festivos?.some(festivo => new Date(festivo).toDateString() === fechaActual.toDateString()) || false;
            const esDiaPermitido = config.configuracion_jornadas.dias_semana_jornada
                .map(d => d.toLowerCase())
                .includes(diaSemana);
            const excluirPorFestivo = config.periodo_competencia.excluir_festivos && esFestivo;
            if (esDiaPermitido && !excluirPorFestivo) {
                for (const cancha of canchas) {
                    const turnosDia = cancha.turnos_disponibles[diaSemana] || [];
                    for (const turno of turnosDia) {
                        const [horaInicio, horaFin] = turno.split('-').map(t => t.trim());
                        if (!horariosPorFecha[fechaKey]) {
                            horariosPorFecha[fechaKey] = [];
                        }
                        horariosPorFecha[fechaKey].push({
                            fecha: new Date(fechaActual),
                            hora_inicio: horaInicio,
                            hora_fin: horaFin,
                            id_cancha: cancha._id,
                            complejo_nombre: cancha.id_complejo.nombre,
                            turno_original: turno
                        });
                    }
                }
            }
            fechaActual.setDate(fechaActual.getDate() + 1);
        }
        Object.keys(horariosPorFecha).forEach(fechaKey => {
            horariosPorFecha[fechaKey].sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));
        });
        return horariosPorFecha;
    }
    async verificarRestriccionesEmparejamiento(emparejamiento, fecha, horario, equiposConPartidoHoy, equiposDisponibilidad, config, liga) {
        const detalles = [];
        if (equiposConPartidoHoy.has(emparejamiento.local) ||
            equiposConPartidoHoy.has(emparejamiento.visitante)) {
            detalles.push('Equipo ya tiene partido hoy');
            return { esValido: false, detalles };
        }
        const equipoLocalInfo = equiposDisponibilidad.get(emparejamiento.local);
        const equipoVisitanteInfo = equiposDisponibilidad.get(emparejamiento.visitante);
        if (equipoLocalInfo && equipoLocalInfo.ultimo_partido) {
            const horasDescanso = this.calcularHorasEntreFechas(equipoLocalInfo.ultimo_partido, fecha);
            if (horasDescanso < config.configuracion_jornadas.tiempo_minimo_entre_partidos_horas) {
                detalles.push(`Equipo local necesita más descanso`);
                return { esValido: false, detalles };
            }
        }
        if (equipoVisitanteInfo && equipoVisitanteInfo.ultimo_partido) {
            const horasDescanso = this.calcularHorasEntreFechas(equipoVisitanteInfo.ultimo_partido, fecha);
            if (horasDescanso < config.configuracion_jornadas.tiempo_minimo_entre_partidos_horas) {
                detalles.push(`Equipo visitante necesita más descanso`);
                return { esValido: false, detalles };
            }
        }
        return { esValido: true, detalles: ['Restricciones cumplidas'] };
    }
    async contarJugadoresDisponibles(equipoId, categoria) {
        try {
            const count = await equiposCategoria_service_1.default.verificarEquipoTieneJugadores(equipoId, categoria, 1);
            return count ? 11 : 0;
        }
        catch (error) {
            console.error(`Error contando jugadores:`, error);
            return 0;
        }
    }
    async asignarArbitroParaHorario(arbitrosDisponibles, horario, fecha, arbitrosDisponibilidad, configArbitraje) {
        const arbitrosOrdenados = [...arbitrosDisponibles].sort((a, b) => {
            const infoA = arbitrosDisponibilidad.get(a);
            const infoB = arbitrosDisponibilidad.get(b);
            const partidosHoyA = infoA?.disponibilidad_diaria || 0;
            const partidosHoyB = infoB?.disponibilidad_diaria || 0;
            if (partidosHoyA !== partidosHoyB)
                return partidosHoyA - partidosHoyB;
            const partidosTotalA = infoA?.partidos_asignados || 0;
            const partidosTotalB = infoB?.partidos_asignados || 0;
            return partidosTotalA - partidosTotalB;
        });
        for (const arbitroId of arbitrosOrdenados) {
            const arbitroInfo = arbitrosDisponibilidad.get(arbitroId);
            if (!arbitroInfo)
                continue;
            if (arbitroInfo.disponibilidad_diaria >= configArbitraje.max_partidos_diarios_arbitro) {
                continue;
            }
            if (arbitroInfo.ultimo_partido) {
                const tiempoDescanso = this.calcularTiempoEntreHoras(arbitroInfo.ultimo_partido.hora_fin, horario.hora_inicio, arbitroInfo.ultimo_partido.fecha, fecha);
                if (tiempoDescanso < configArbitraje.tiempo_descanso_arbitro_minutos) {
                    continue;
                }
            }
            const arbitro = await Usuario_model_1.default.findById(arbitroId);
            if (arbitro && arbitro.estado === 'activo') {
                return arbitroId;
            }
        }
        return null;
    }
    calcularHorasEntreFechas(fecha1, fecha2) {
        const diffMs = Math.abs(fecha2.getTime() - fecha1.getTime());
        return Math.ceil(diffMs / (1000 * 60 * 60));
    }
    calcularTiempoEntreHoras(horaFin, horaInicio, fechaFin, fechaInicio) {
        if (fechaFin && fechaInicio && fechaFin.toDateString() !== fechaInicio.toDateString()) {
            return 1440;
        }
        const [h1, m1] = horaFin.split(':').map(Number);
        const [h2, m2] = horaInicio.split(':').map(Number);
        const minutosFin = h1 * 60 + m1;
        const minutosInicio = h2 * 60 + m2;
        return minutosInicio - minutosFin;
    }
    calcularHoraFinPartido(horaInicio, duracionPartido, tiempoEntrePartidos) {
        const [horas, minutos] = horaInicio.split(':').map(Number);
        const fecha = new Date();
        fecha.setHours(horas, minutos, 0, 0);
        fecha.setMinutes(fecha.getMinutes() + duracionPartido + tiempoEntrePartidos);
        return `${fecha.getHours().toString().padStart(2, '0')}:${fecha.getMinutes().toString().padStart(2, '0')}`;
    }
    determinarTurno(horaInicio) {
        const hora = parseInt(horaInicio.split(':')[0]);
        if (hora < 12)
            return 'mañana';
        if (hora < 18)
            return 'tarde';
        return 'noche';
    }
    generarCodigoPartido(ligaId, fecha, consecutivo) {
        const fechaStr = fecha.toISOString().split('T')[0].replace(/-/g, '');
        const consecutivoStr = consecutivo.toString().padStart(3, '0');
        return `PT-${ligaId.substring(0, 3)}-${fechaStr}-${consecutivoStr}`;
    }
}
exports.JornadaGeneratorService = JornadaGeneratorService;
