import mongoose from 'mongoose';
import { IArbitroDisponibilidad, IEquipoDisponibilidad, IGeneracionPartidosConfig, IHorarioDisponible, IJornadaGenerada, IPartidoGenerado, IValidacionResult } from '../../../models/types/calendar.types';
import Liga from '../../../models/BD/Liga';
import Cancha from '../../../models/BD/Cancha';
import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';
import Equipo from '../../../models/BD/Equipo';


export class JornadaGeneratorService {

    /**
     * Genera jornadas automáticamente basado en el tipo de competencia
     */
    async generarJornadas(config: IGeneracionPartidosConfig): Promise<IJornadaGenerada[]> {
        try {
            console.log('Iniciando generación de jornadas para liga:', config.id_liga);

            // 1. Validar configuración
            const validacion = await this.validarConfiguracionCompleta(config);
            if (!validacion.esValido) {
                throw new Error(`Configuración inválida: ${validacion.errores.join(', ')}`);
            }

            // 2. Obtener información de la liga
            const liga = await Liga.findById(config.id_liga);
            if (!liga) throw new Error('Liga no encontrada');

            // 3. Determinar cantidad de jornadas según tipo de competencia
            const cantidadJornadas = await this.calcularCantidadJornadas(config, liga);
            console.log(`Jornadas calculadas: ${cantidadJornadas}`);

            // 4. Generar bloques de fechas para cada jornada
            const bloquesJornadas = this.generarBloquesJornadas(config, cantidadJornadas);
            console.log(`Bloques generados: ${bloquesJornadas.length}`);

            // 5. Generar emparejamientos de equipos según formato
            const emparejamientos = await this.generarEmparejamientos(
                config.equipos_inscritos,
                config.tipo_calendario,
                config.configuracion_competencia
            );
            console.log(`Emparejamientos generados: ${emparejamientos.length}`);

            // 6. Generar calendario completo con todos los horarios disponibles
            const calendarioCompleto = await this.generarCalendarioCompleto(config);
            console.log(`Días con horarios disponibles: ${Object.keys(calendarioCompleto).length}`);

            // 7. Asignar partidos a jornadas considerando restricciones
            const jornadasConPartidos = await this.asignarPartidosAJornadas(
                emparejamientos,
                bloquesJornadas,
                calendarioCompleto,
                config,
                liga
            );

            console.log(`Jornadas con partidos: ${jornadasConPartidos.length}`);

            return jornadasConPartidos;

        } catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }

    /**
     * Valida la configuración completa
     */
    async validarConfiguracionCompleta(config: IGeneracionPartidosConfig): Promise<IValidacionResult> {
        const errores: string[] = [];
        const advertencias: string[] = [];

        try {
            // Validar datos básicos
            if (!config.id_liga) errores.push('ID de liga es requerido');
            if (!config.equipos_inscritos || config.equipos_inscritos.length < 2) {
                errores.push('Se necesitan al menos 2 equipos inscritos');
            }

            // Validar configuración de jornadas
            if (!config.configuracion_jornadas.duracion_jornada_dias || config.configuracion_jornadas.duracion_jornada_dias < 1) {
                errores.push('La duración de las jornadas debe ser al menos 1 día');
            }

            if (!config.configuracion_jornadas.dias_semana_jornada || config.configuracion_jornadas.dias_semana_jornada.length === 0) {
                errores.push('Debe especificar al menos un día de la semana para las jornadas');
            }

            // Validar días de la semana
            const diasValidos = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sabado', 'domingo'];
            const diasInvalidos = config.configuracion_jornadas.dias_semana_jornada.filter(
                dia => !diasValidos.includes(dia.toLowerCase())
            );

            if (diasInvalidos.length > 0) {
                errores.push(`Días inválidos: ${diasInvalidos.join(', ')}`);
            }

            // Validar período
            if (config.periodo_competencia.fecha_inicio >= config.periodo_competencia.fecha_fin) {
                errores.push('La fecha de inicio debe ser anterior a la fecha de fin');
            }

            // Validar recursos disponibles
            const canchas = await Cancha.find({
                _id: { $in: config.canchas_disponibles },
                estado: 'activa'
            });

            if (canchas.length === 0) {
                errores.push('No hay canchas disponibles activas');
            }

            const arbitros = await Usuario.find({
                _id: { $in: config.arbitros_disponibles },
                tipo: 'arbitro',
                estado: 'activo'
            });

            if (arbitros.length === 0) {
                errores.push('No hay árbitros disponibles activos');
            }

            // Validar equipos
            const equipos = await Equipo.find({
                _id: { $in: config.equipos_inscritos },
                estado: 'activo'
            });

            if (equipos.length !== config.equipos_inscritos.length) {
                advertencias.push(`Algunos equipos no se encontraron o no están activos. Encontrados: ${equipos.length}/${config.equipos_inscritos.length}`);
            }

            // Calcular estimaciones
            const diasDisponibles = this.calcularDiasDisponibles(config);
            const jornadasPosibles = Math.floor(diasDisponibles / config.configuracion_jornadas.duracion_jornada_dias);

            if (jornadasPosibles < 1) {
                errores.push(`No hay suficientes días disponibles. Necesitas al menos ${config.configuracion_jornadas.duracion_jornada_dias} día(s) pero solo hay ${diasDisponibles} disponible(s)`);
            }

            return {
                esValido: errores.length === 0,
                errores,
                advertencias,
                datos_estimados: {
                    jornadas_posibles: jornadasPosibles,
                    partidos_por_jornada: Math.floor(config.equipos_inscritos.length / 2),
                    duracion_total_dias: diasDisponibles,
                    recursos_necesarios: {
                        canchas_minimas: Math.ceil(config.equipos_inscritos.length / 4),
                        arbitros_minimos: Math.ceil(config.equipos_inscritos.length / 6),
                        horarios_minimos: config.equipos_inscritos.length
                    }
                }
            };

        } catch (error) {
            console.error('Error en validación:', error);
            errores.push(`Error de validación`);
            return {
                esValido: false,
                errores,
                advertencias,
                datos_estimados: {
                    jornadas_posibles: 0,
                    partidos_por_jornada: 0,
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

    /**
     * Calcula días disponibles considerando restricciones
     */
    private calcularDiasDisponibles(config: IGeneracionPartidosConfig): number {
        let count = 0;
        let fechaActual = new Date(config.periodo_competencia.fecha_inicio);
        const fechaFin = new Date(config.periodo_competencia.fecha_fin);
        const diasPermitidos = config.configuracion_jornadas.dias_semana_jornada.map(d => d.toLowerCase());
        const diasFestivos = config.periodo_competencia.dias_festivos || [];

        while (fechaActual <= fechaFin) {
            const diaSemana = this.getNombreDia(fechaActual.getDay()).toLowerCase();

            const esDiaPermitido = diasPermitidos.includes(diaSemana);
            const esFestivo = diasFestivos.some(festivo =>
                new Date(festivo).toDateString() === fechaActual.toDateString()
            );

            if (esDiaPermitido && !(config.periodo_competencia.excluir_festivos && esFestivo)) {
                count++;
            }

            fechaActual.setDate(fechaActual.getDate() + 1);
        }

        return count;
    }

    /**
     * Calcula cantidad de jornadas según tipo de competencia
     */
    private async calcularCantidadJornadas(
        config: IGeneracionPartidosConfig,
        liga: any
    ): Promise<number> {
        const numEquipos = config.equipos_inscritos.length;
           const jornadasIda = numEquipos % 2 === 0 ? numEquipos - 1 : numEquipos;

        switch (config.tipo_calendario) {
            case 'liga':
                if (config.configuracion_competencia.formato_liga === 'ida_vuelta') {
                    return jornadasIda* 2;
                } else if (config.configuracion_competencia.formato_liga === 'ida') {
                    return jornadasIda;
                } else {
                    // Todos contra todos (cada equipo juega contra todos)
                    return jornadasIda;
                }
///????
            case 'torneo':
            case 'copa':
                if (config.configuracion_competencia.tipo_torneo === 'eliminatorio') {
                    // Torneo eliminatorio puro
                    return Math.ceil(Math.log2(numEquipos));
                } else {
                    // Grupos + eliminatoria
                    const equiposPorGrupo = config.configuracion_competencia.equipos_por_grupo || 4;
                    const grupos = Math.ceil(numEquipos / equiposPorGrupo);
                    const jornadasGrupos = equiposPorGrupo - 1;
                    const jornadasEliminatoria = Math.ceil(Math.log2(grupos * (config.configuracion_competencia.clasificados_por_grupo || 2)));
                    return jornadasGrupos + jornadasEliminatoria;
                }

            case 'campeonato':
                // Campeonato mixto: fase de grupos + todos contra todos
                return Math.ceil(numEquipos / 2) + (numEquipos - 1);

            default:
                // Calcular basado en días disponibles
                const diasDisponibles = this.calcularDiasDisponibles(config);
                return Math.floor(diasDisponibles / config.configuracion_jornadas.duracion_jornada_dias);
        }
    }

    /**
     * Genera bloques de fechas para cada jornada
     */
    /**
     * Genera bloques de fechas para cada jornada (CORREGIDO)
     */
    private normalizarFecha(fecha: Date | string): Date {
    const f = new Date(fecha);
    f.setHours(0, 0, 0, 0); // Normalizar a medianoche local
    return f;
}

private generarBloquesJornadas(
    config: IGeneracionPartidosConfig,
    cantidadJornadas: number
): Array<{ jornada: number, fecha_inicio: Date, fecha_fin: Date, dias: Date[] }> {
    const bloques = [];
    const duracionJornada = config.configuracion_jornadas.duracion_jornada_dias;
    const diasSemanaPermitidos = config.configuracion_jornadas.dias_semana_jornada.map(d => d.toLowerCase());

    // ✅ NORMALIZAR FECHAS
    let fechaActual = this.normalizarFecha(config.periodo_competencia.fecha_inicio);
    const fechaFin = this.normalizarFecha(config.periodo_competencia.fecha_fin);  // Convertir a Date

        let jornadaActual = 1;

        console.log("=== DEBUG: GENERAR BLOQUES ===");
        console.log("Fecha inicio (Date):", fechaActual);
        console.log("Fecha fin (Date):", fechaFin);
        console.log("Fecha fin (string original):", config.periodo_competencia.fecha_fin);
        console.log("¿fechaActual <= fechaFin?", fechaActual <= fechaFin);
        console.log("Tipo fechaActual:", typeof fechaActual);
        console.log("Tipo fechaFin:", typeof fechaFin);

        // Avanzar al primer día permitido
        fechaActual = this.encontrarProximoDiaPermitido(
            fechaActual,
            diasSemanaPermitidos,
            config.periodo_competencia.dias_festivos || [],
            config.periodo_competencia.excluir_festivos
        );

        console.log("Fecha después de encontrar próximo día:", fechaActual);
        console.log("¿fechaActual <= fechaFin?", fechaActual <= fechaFin);
        console.log("jornadaActual <= cantidadJornadas?", jornadaActual <= cantidadJornadas);

        // CORREGIDO: Usar fechaFin (Date) en lugar de config.periodo_competencia.fecha_fin (string)
        while (jornadaActual <= cantidadJornadas && fechaActual <= fechaFin) {
            console.log("✓ ENTRA AL WHILE PRINCIPAL");

            // Generar los días de esta jornada
            const diasJornada: Date[] = [];
            let diasAgregados = 0;
            let fechaTemporal = new Date(fechaActual);

            console.log("Buscando días para jornada...");
            console.log("fechaTemporal:", fechaTemporal);
            console.log("fechaFin:", fechaFin);

            // CORREGIDO: Usar fechaFin (Date) aquí también
            while (diasAgregados < duracionJornada && fechaTemporal <= fechaFin) {
                const diaSemana = this.getNombreDia(fechaTemporal.getDay()).toLowerCase();
                const esFestivo = config.periodo_competencia.dias_festivos?.some(festivo =>
                    new Date(festivo).toDateString() === fechaTemporal.toDateString()
                ) || false;

                console.log(`Evaluando ${fechaTemporal.toISOString()}: ${diaSemana}`);

                // Solo agregar si es día permitido y no es festivo (si se excluyen)
                if (diasSemanaPermitidos.includes(diaSemana) &&
                    !(config.periodo_competencia.excluir_festivos && esFestivo)) {

                    diasJornada.push(new Date(fechaTemporal));
                    diasAgregados++;
                    console.log(`✓ Agregado (${diasAgregados}/${duracionJornada})`);
                } else {
                    console.log(`✗ No permitido`);
                }

                fechaTemporal.setDate(fechaTemporal.getDate() + 1);
            }

            console.log(`Días encontrados: ${diasJornada.length}`);

            // Si encontramos días para la jornada, agregar el bloque
            if (diasJornada.length > 0) {
                const bloque = {
                    jornada: jornadaActual,
                    fecha_inicio: new Date(diasJornada[0]),
                    fecha_fin: new Date(diasJornada[diasJornada.length - 1]),
                    dias: diasJornada
                };

                bloques.push(bloque);
                console.log(`✓ Jornada ${jornadaActual} creada`);

                jornadaActual++;
            } else {
                console.log("✗ No se encontraron días para la jornada");
                break;
            }

            // Avanzar al siguiente día después de la jornada
            fechaActual = new Date(fechaActual);
            fechaActual.setDate(fechaActual.getDate() + duracionJornada);

            // Encontrar próximo día permitido para la siguiente jornada
            fechaActual = this.encontrarProximoDiaPermitido(
                fechaActual,
                diasSemanaPermitidos,
                config.periodo_competencia.dias_festivos || [],
                config.periodo_competencia.excluir_festivos
            );

            console.log("Nueva fechaActual para siguiente jornada:", fechaActual);
        }

        console.log("=== FIN GENERACIÓN BLOQUES ===");
        console.log(`Total bloques generados: ${bloques.length}`);

        return bloques;
    }
    /**
     * Encuentra el próximo día permitido para jugar
     */
    private encontrarProximoDiaPermitido(
        fechaInicio: Date,
        diasPermitidos: string[],
        diasFestivos: Date[],
        excluirFestivos: boolean
    ): Date  {
        console.log("=== ENCONTRAR PRÓXIMO DÍA PERMITIDO ===");
        console.log("Fecha inicio recibida:", fechaInicio);
        console.log("Días permitidos:", diasPermitidos);
        console.log("Excluir festivos:", excluirFestivos);

        let fecha = new Date(fechaInicio);
        let contador = 0;
        const maxIteraciones = 365; // Para evitar loop infinito

        while (contador < maxIteraciones) {
            contador++;
            const diaSemana = this.getNombreDia(fecha.getDay()).toLowerCase();
            console.log(`Iteración ${contador}: fecha=${fecha.toISOString()}, dia=${diaSemana}`);

            const esFestivo = diasFestivos.some(festivo =>
                new Date(festivo).toDateString() === fecha.toDateString()
            );

            const esValido = diasPermitidos.includes(diaSemana) &&
                !(excluirFestivos && esFestivo);

            if (esValido) {
                console.log(`✓ DÍA ENCONTRADO: ${fecha.toISOString()} (${diaSemana})`);
                return fecha;
            }

            fecha.setDate(fecha.getDate() + 1);
        }

        console.log("✗ NO SE ENCONTRÓ DÍA PERMITIDO");
        return fechaInicio; // O maneja el error apropiadamente
    }

    /**
     * Obtiene nombre del día en español
     */
    private getNombreDia(dayIndex: number): string {
        const dias = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
        return dias[dayIndex];
    }

    /**
     * Genera emparejamientos según el tipo de competencia
     */
    private async generarEmparejamientos(
        equiposIds: string[],
        tipoCalendario: string,
        configCompetencia: any
    ): Promise<Array<{ local: string, visitante: string, ronda?: number, grupo?: string }>> {
        const emparejamientos: Array<{ local: string, visitante: string, ronda?: number, grupo?: string }> = [];

        switch (tipoCalendario) {
            case 'liga':
                emparejamientos.push(...this.generarEmparejamientosLiga(equiposIds, configCompetencia));
                break;

            case 'torneo':
            case 'copa':
                emparejamientos.push(...await this.generarEmparejamientosTorneo(equiposIds, configCompetencia));
                break;

            case 'campeonato':
                emparejamientos.push(...await this.generarEmparejamientosCampeonato(equiposIds, configCompetencia));
                break;

            default:
                // Round Robin básico
                emparejamientos.push(...this.generarRoundRobin(equiposIds));
        }

        return emparejamientos;
    }

    /**
     * Genera emparejamientos para liga
     */
   private generarEmparejamientosLiga(
    equiposIds: string[], 
    config: any
): Array<{ local: string, visitante: string }> {
    const emparejamientos: Array<{ local: string, visitante: string }> = [];
    const equipos = [...equiposIds];

    // Si número impar, agregar "descanso"
    if (equipos.length % 2 !== 0) {
        equipos.push('DESCANSO');
    }

    const numEquipos = equipos.length;
    const numRondas = numEquipos - 1;

    // ===== FASE 1: GENERAR SOLO LA IDA =====
    for (let ronda = 0; ronda < numRondas; ronda++) {
        for (let i = 0; i < numEquipos / 2; i++) {
            const local = equipos[i];
            const visitante = equipos[numEquipos - 1 - i];

            if (local !== 'DESCANSO' && visitante !== 'DESCANSO') {
                emparejamientos.push({ local, visitante });
            }
        }

        // Rotar equipos (algoritmo Round Robin)
        const ultimo = equipos.pop();
        if (ultimo) {
            equipos.splice(1, 0, ultimo);
        }
    }

    // ===== FASE 2: SI ES IDA Y VUELTA, DUPLICAR INVIRTIENDO =====
    if (config.formato_liga === 'ida_vuelta') {
        const partidosIda = [...emparejamientos]; // Copiar ida
        
        for (const partido of partidosIda) {
            // Agregar la vuelta (local y visitante invertidos)
            emparejamientos.push({
                local: partido.visitante,
                visitante: partido.local
            });
        }
    }

    return emparejamientos;
}
    /**
     * Genera emparejamientos para torneo eliminatorio
     */
    private async generarEmparejamientosTorneo(
        equiposIds: string[],
        config: any
    ): Promise<Array<{ local: string, visitante: string, ronda: number }>> {
        const emparejamientos: Array<{ local: string, visitante: string, ronda: number, grupo?: string }> = [];

        if (config.tipo_torneo === 'eliminatorio') {
            // Torneo eliminatorio simple
            const equipos = [...equiposIds];

            // Si no es potencia de 2, agregar byes
            const potencia2 = Math.pow(2, Math.ceil(Math.log2(equipos.length)));
            const byes = potencia2 - equipos.length;

            // Mezclar equipos
            for (let i = equipos.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [equipos[i], equipos[j]] = [equipos[j], equipos[i]];
            }

            let ronda = 1;
            let participantes = equipos;

            while (participantes.length > 1) {
                const nuevosParticipantes: string[] = [];

                for (let i = 0; i < participantes.length; i += 2) {
                    if (i + 1 < participantes.length) {
                        emparejamientos.push({
                            local: participantes[i],
                            visitante: participantes[i + 1],
                            ronda
                        });
                        // Ganador avanza (simulado)
                        nuevosParticipantes.push(participantes[i]);
                    } else {
                        // Bye
                        nuevosParticipantes.push(participantes[i]);
                    }
                }

                participantes = nuevosParticipantes;
                ronda++;
            }
        } else {
            // Fase de grupos + eliminatoria
            const equiposPorGrupo = config.equipos_por_grupo || 4;
            const grupos = Math.ceil(equiposIds.length / equiposPorGrupo);

            // Crear grupos
            const equiposMezclados = [...equiposIds].sort(() => Math.random() - 0.5);
            const gruposEquipos: string[][] = [];

            for (let g = 0; g < grupos; g++) {
                gruposEquipos.push(equiposMezclados.slice(g * equiposPorGrupo, (g + 1) * equiposPorGrupo));
            }

            // Generar partidos de grupos (todos contra todos)
            let ronda = 1;
            gruposEquipos.forEach((grupo, grupoIndex) => {
                for (let i = 0; i < grupo.length; i++) {
                    for (let j = i + 1; j < grupo.length; j++) {
                        emparejamientos.push({
                            local: grupo[i],
                            visitante: grupo[j],
                            ronda,
                            grupo: `Grupo ${grupoIndex + 1}`
                        });
                    }
                }
                ronda++;
            });
        }

        return emparejamientos;
    }

    /**
     * Genera emparejamientos para campeonato
     */
    private async generarEmparejamientosCampeonato(
        equiposIds: string[],
        config: any
    ): Promise<Array<{ local: string, visitante: string, fase: string }>> {
        const emparejamientos: Array<{ local: string, visitante: string, fase: string }> = [];

        // Primera fase: grupos
        const equiposPorGrupo = 4;
        const grupos = Math.ceil(equiposIds.length / equiposPorGrupo);
        const equiposMezclados = [...equiposIds].sort(() => Math.random() - 0.5);

        for (let g = 0; g < grupos; g++) {
            const grupo = equiposMezclados.slice(g * equiposPorGrupo, (g + 1) * equiposPorGrupo);

            for (let i = 0; i < grupo.length; i++) {
                for (let j = i + 1; j < grupo.length; j++) {
                    emparejamientos.push({
                        local: grupo[i],
                        visitante: grupo[j],
                        fase: `Grupo ${g + 1}`
                    });
                }
            }
        }

        // Segunda fase: todos contra todos (entre mejores de cada grupo)
        // Implementar según necesidades específicas

        return emparejamientos;
    }

    /**
     * Round Robin básico
     */
    private generarRoundRobin(equiposIds: string[]): Array<{ local: string, visitante: string }> {
        const emparejamientos: Array<{ local: string, visitante: string }> = [];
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

    /**
     * Genera calendario completo de horarios disponibles
     */
    private async generarCalendarioCompleto(
        config: IGeneracionPartidosConfig
    ): Promise<Record<string, IHorarioDisponible[]>> {

        const canchas = await Cancha.find({
            _id: { $in: config.canchas_disponibles },
            estado: 'activa'
        }).populate('id_complejo');

        const horariosPorFecha: Record<string, IHorarioDisponible[]> = {};

        // Iterar por cada día del período
        let fechaActual = new Date(config.periodo_competencia.fecha_inicio);
        const fechaFin = new Date(config.periodo_competencia.fecha_fin);

        while (fechaActual <= fechaFin) {
            const fechaKey = fechaActual.toISOString().split('T')[0];
            const diaSemana = this.getNombreDia(fechaActual.getDay()).toLowerCase();

            // Solo considerar días permitidos y no festivos
            const esFestivo = config.periodo_competencia.dias_festivos?.some(festivo =>
                new Date(festivo).toDateString() === fechaActual.toDateString()
            ) || false;

            const esDiaPermitido = config.configuracion_jornadas.dias_semana_jornada
                .map(d => d.toLowerCase())
                .includes(diaSemana);

            const excluirPorFestivo = config.periodo_competencia.excluir_festivos && esFestivo;

            if (esDiaPermitido && !excluirPorFestivo) {

                for (const cancha of canchas) {
                    const turnosDia = cancha.turnos_disponibles[diaSemana as keyof typeof cancha.turnos_disponibles] || [];

                    for (const turno of turnosDia) {
                        const [horaInicio, horaFin] = turno.split('-').map(t => t.trim());

                        // Determinar turno (mañana, tarde, noche)
                        const horaNum = parseInt(horaInicio.split(':')[0]);
                        let turnoClasificacion: 'mañana' | 'tarde' | 'noche';

                        if(horaNum >=6 && horaNum<12){
                            turnoClasificacion = 'mañana';
                        }else if(horaNum >= 12 && horaNum < 19){
                            turnoClasificacion = 'tarde';
                        }else{
                            turnoClasificacion = 'noche';
                        }
                        /* 
                        if (horaNum < 12) turnoClasificacion = 'mañana';
                        else if (horaNum < 19) turnoClasificacion = 'tarde';
                        else turnoClasificacion = 'noche';
*/
                        if (!horariosPorFecha[fechaKey]) {
                            horariosPorFecha[fechaKey] = [];
                        }

                        horariosPorFecha[fechaKey].push({
                            fecha: new Date(fechaActual),
                            hora_inicio: horaInicio,
                            hora_fin: horaFin,
                            id_cancha: cancha._id,
                            complejo_nombre: (cancha.id_complejo as any).nombre,
                            turno_original: turno
                        });
                    }
                }
            }

            fechaActual.setDate(fechaActual.getDate() + 1);
        }

        // Ordenar horarios por hora de inicio
        Object.keys(horariosPorFecha).forEach(fechaKey => {
            horariosPorFecha[fechaKey].sort((a, b) =>
                a.hora_inicio.localeCompare(b.hora_inicio)
            );
        });

        return horariosPorFecha;
    }

    /**
     * Asigna partidos a jornadas considerando todas las restricciones
     */
    private async asignarPartidosAJornadas(
        emparejamientos: Array<{ local: string, visitante: string, ronda?: number, grupo?: string }>,
        bloquesJornadas: Array<{ jornada: number, fecha_inicio: Date, fecha_fin: Date, dias: Date[] }>,
        calendarioCompleto: Record<string, IHorarioDisponible[]>,
        config: IGeneracionPartidosConfig,
        liga: any
    ): Promise<IJornadaGenerada[]> {

        const jornadas: IJornadaGenerada[] = [];

        // Estructuras para control de restricciones
        const equiposDisponibilidad = new Map<string, IEquipoDisponibilidad>();
        const arbitrosDisponibilidad = new Map<string, IArbitroDisponibilidad>();

        // Inicializar disponibilidad de equipos
        for (const equipoId of config.equipos_inscritos) {
            equiposDisponibilidad.set(equipoId, {
                equipo_id: equipoId,
                ultimo_partido: null,
                partidos_jugados: 0,
                partidos_local: 0,
                partidos_visitante: 0,
                dias_descanso: 0,
                jugadores_disponibles: await this.contarJugadoresDisponibles(equipoId, config.categorias_permitidas[0])
            });
        }

        // Inicializar disponibilidad de árbitros
        for (const arbitroId of config.arbitros_disponibles) {
            arbitrosDisponibilidad.set(arbitroId, {
                arbitro_id: arbitroId,
                partidos_asignados: 0,
                ultimo_partido: null,
                complejo_asignado: null,
                disponibilidad_diaria: 0
            });
        }

        let indiceEmparejamiento = 0;

        for (const bloque of bloquesJornadas) {
            if (indiceEmparejamiento >= emparejamientos.length) break;

            const partidosJornada: IPartidoGenerado[] = [];
            const equiposEnJornada = new Set<string>();
            const canchasUtilizadas = new Set<string>();
            const arbitrosUtilizados = new Set<string>();

            // Resetar disponibilidad diaria de árbitros
            arbitrosDisponibilidad.forEach(arbitro => {
                arbitro.disponibilidad_diaria = 0;
            });

            // Iterar por cada día de la jornada
            for (let diaIndex = 0; diaIndex < bloque.dias.length; diaIndex++) {
                const fechaDia = bloque.dias[diaIndex];
                const fechaKey = fechaDia.toISOString().split('T')[0];
                const horariosDia = calendarioCompleto[fechaKey] || [];

                // Control por día
                const equiposConPartidoHoy = new Set<string>();
                const arbitrosAsignadosHoy = new Map<string, number>();

                // Ordenar emparejamientos por prioridad
                const emparejamientosOrdenados = this.ordenarEmparejamientosPorPrioridad(
                    emparejamientos.slice(indiceEmparejamiento),
                    equiposDisponibilidad
                );

                for (const horario of horariosDia) {
                    if (indiceEmparejamiento >= emparejamientos.length) break;

                    // Buscar emparejamiento válido para este horario
                    let emparejamientoAsignado = null;
                    let indiceEmparejamientoLocal = 0;

                    for (const emp of emparejamientosOrdenados) {
                        const restricciones = await this.verificarRestriccionesEmparejamiento(
                            emp,
                            fechaDia,
                            horario,
                            equiposConPartidoHoy,
                            equiposDisponibilidad,
                            config
                        );

                        if (restricciones.esValido) {
                            emparejamientoAsignado = emp;
                            indiceEmparejamiento += emparejamientosOrdenados.indexOf(emp) + 1;
                            break;
                        }

                        indiceEmparejamientoLocal++;
                    }

                    if (!emparejamientoAsignado) {
                        continue;
                    }

                    // Asignar árbitro
                    const arbitroAsignado = await this.asignarArbitroParaHorario(
                        config.arbitros_disponibles,
                        horario,
                        fechaDia,
                        arbitrosDisponibilidad,
                        config.configuracion_arbitraje
                    );

                    if (!arbitroAsignado) {
                        continue;
                    }

                    // Crear partido
                    const partido: IPartidoGenerado = {
                        id_temporal: `partido_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                        equipo_local: emparejamientoAsignado.local,
                        equipo_visitante: emparejamientoAsignado.visitante,
                        fecha_programada: fechaDia,
                        dia_jornada: diaIndex + 1,
                        hora_inicio: horario.hora_inicio,
                        hora_fin: this.calcularHoraFinPartido(
                            horario.hora_inicio,
                            config.configuracion_partidos.duracion_partido_minutos,
                            config.configuracion_partidos.tiempo_entre_partidos_minutos
                        ),
                        id_cancha: horario.id_cancha,
                        arbitro_principal: arbitroAsignado,
                        categoria: config.categorias_permitidas[0],
                        orden_dia: partidosJornada.length + 1,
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

                    partidosJornada.push(partido);

                    // Actualizar registros
                    equiposConPartidoHoy.add(emparejamientoAsignado.local);
                    equiposConPartidoHoy.add(emparejamientoAsignado.visitante);

                    equiposEnJornada.add(emparejamientoAsignado.local);
                    equiposEnJornada.add(emparejamientoAsignado.visitante);

                    canchasUtilizadas.add(horario.id_cancha.toString());
                    arbitrosUtilizados.add(arbitroAsignado);

                    // Actualizar disponibilidad de equipos
                    const equipoLocalInfo = equiposDisponibilidad.get(emparejamientoAsignado.local)!;
                    const equipoVisitanteInfo = equiposDisponibilidad.get(emparejamientoAsignado.visitante)!;

                    equipoLocalInfo.ultimo_partido = fechaDia;
                    equipoLocalInfo.partidos_jugados++;
                    equipoLocalInfo.partidos_local++;

                    equipoVisitanteInfo.ultimo_partido = fechaDia;
                    equipoVisitanteInfo.partidos_jugados++;
                    equipoVisitanteInfo.partidos_visitante++;

                    // Actualizar árbitro
                    const arbitroInfo = arbitrosDisponibilidad.get(arbitroAsignado)!;
                    arbitroInfo.partidos_asignados++;
                    arbitroInfo.ultimo_partido = {
                        fecha: fechaDia,
                        hora_fin: partido.hora_fin,
                        complejo: horario.complejo_nombre
                    };
                    arbitroInfo.complejo_asignado = horario.complejo_nombre;
                    arbitroInfo.disponibilidad_diaria++;

                    arbitrosAsignadosHoy.set(arbitroAsignado, (arbitrosAsignadosHoy.get(arbitroAsignado) || 0) + 1);
                }
            }

            // Crear jornada si tiene partidos
            if (partidosJornada.length > 0) {
                const jornada: IJornadaGenerada = {
                    numero_jornada: bloque.jornada,
                    nombre_jornada: `Jornada ${bloque.jornada}`,
                    fechas: {
                        inicio: bloque.fecha_inicio,
                        termino: bloque.fecha_fin,
                        dias: bloque.dias
                    },
                    partidos: partidosJornada,
                    estado: 'programada',
                    metadata: {
                        total_dias: bloque.dias.length,
                        total_partidos: partidosJornada.length,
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
     * Ordena emparejamientos por prioridad
     */
    private ordenarEmparejamientosPorPrioridad(
        emparejamientos: Array<{ local: string, visitante: string }>,
        equiposDisponibilidad: Map<string, IEquipoDisponibilidad>
    ): Array<{ local: string, visitante: string }> {

        return [...emparejamientos].sort((a, b) => {
            // Prioridad 1: Equipos que han jugado menos partidos
            const partidosA = equiposDisponibilidad.get(a.local)!.partidos_jugados +
                equiposDisponibilidad.get(a.visitante)!.partidos_jugados;
            const partidosB = equiposDisponibilidad.get(b.local)!.partidos_jugados +
                equiposDisponibilidad.get(b.visitante)!.partidos_jugados;

            if (partidosA !== partidosB) return partidosA - partidosB;

            // Prioridad 2: Equipos con más días de descanso
            const ultimoA = equiposDisponibilidad.get(a.local)!.ultimo_partido;
            const ultimoB = equiposDisponibilidad.get(b.local)!.ultimo_partido;

            if (!ultimoA && ultimoB) return -1;
            if (ultimoA && !ultimoB) return 1;
            if (!ultimoA && !ultimoB) return 0;

            return 0;
        });
    }

    /**
     * Verifica todas las restricciones para un emparejamiento
     */
    private async verificarRestriccionesEmparejamiento(
        emparejamiento: { local: string, visitante: string },
        fecha: Date,
        horario: IHorarioDisponible,
        equiposConPartidoHoy: Set<string>,
        equiposDisponibilidad: Map<string, IEquipoDisponibilidad>,
        config: IGeneracionPartidosConfig
    ): Promise<{ esValido: boolean; detalles: string[] }> {

        const detalles: string[] = [];

        // 1. Verificar que equipos no jueguen doble en el mismo día
        if (equiposConPartidoHoy.has(emparejamiento.local) ||
            equiposConPartidoHoy.has(emparejamiento.visitante)) {
            detalles.push('Equipo ya tiene partido hoy');
            return { esValido: false, detalles };
        }

        // 2. Verificar tiempo de descanso entre partidos
        const equipoLocalInfo = equiposDisponibilidad.get(emparejamiento.local);
        const equipoVisitanteInfo = equiposDisponibilidad.get(emparejamiento.visitante);

        if (equipoLocalInfo && equipoLocalInfo.ultimo_partido) {
            const horasDescanso = this.calcularHorasEntreFechas(equipoLocalInfo.ultimo_partido, fecha);
            if (horasDescanso < config.configuracion_jornadas.tiempo_minimo_entre_partidos_horas) {
                detalles.push(`Equipo local necesita más descanso: ${horasDescanso}h < ${config.configuracion_jornadas.tiempo_minimo_entre_partidos_horas}h`);
                return { esValido: false, detalles };
            }
        }

        if (equipoVisitanteInfo && equipoVisitanteInfo.ultimo_partido) {
            const horasDescanso = this.calcularHorasEntreFechas(equipoVisitanteInfo.ultimo_partido, fecha);
            if (horasDescanso < config.configuracion_jornadas.tiempo_minimo_entre_partidos_horas) {
                detalles.push(`Equipo visitante necesita más descanso: ${horasDescanso}h < ${config.configuracion_jornadas.tiempo_minimo_entre_partidos_horas}h`);
                return { esValido: false, detalles };
            }
        }

        // 3. Verificar que los equipos tengan jugadores para la categoría
        const jugadoresLocal = await this.contarJugadoresDisponibles(
            emparejamiento.local,
            config.categorias_permitidas[0]
        );

        const jugadoresVisitante = await this.contarJugadoresDisponibles(
            emparejamiento.visitante,
            config.categorias_permitidas[0]
        );

        // Mínimo 7 jugadores para un partido (5 titulares + 2 suplentes)
        if (jugadoresLocal < 7) {
            detalles.push(`Equipo local no tiene suficientes jugadores: ${jugadoresLocal} < 7`);
            return { esValido: false, detalles };
        }

        if (jugadoresVisitante < 7) {
            detalles.push(`Equipo visitante no tiene suficientes jugadores: ${jugadoresVisitante} < 7`);
            return { esValido: false, detalles };
        }

        // 4. Verificar restricción de localías consecutivas
        if (config.restricciones.evitar_localias_consecutivas) {
            if (equipoLocalInfo && equipoLocalInfo.partidos_local >= config.restricciones.max_partidos_consecutivos_local) {
                detalles.push(`Equipo local tiene demasiados partidos como local consecutivos: ${equipoLocalInfo.partidos_local}`);
                return { esValido: false, detalles };
            }

            if (equipoVisitanteInfo && equipoVisitanteInfo.partidos_visitante >= config.restricciones.max_partidos_consecutivos_visitante) {
                detalles.push(`Equipo visitante tiene demasiados partidos como visitante consecutivos: ${equipoVisitanteInfo.partidos_visitante}`);
                return { esValido: false, detalles };
            }
        }

        return { esValido: true, detalles: ['Todas las restricciones cumplidas'] };
    }

    /**
     * Cuenta jugadores disponibles para una categoría
     */
    private async contarJugadoresDisponibles(equipoId: string, categoria: string): Promise<number> {
        try {
            // Este método necesita implementarse según tu modelo de participantes
            // Por ahora retornamos un valor por defecto
            return 11; // Valor por defecto
        } catch (error) {
            console.error(`Error contando jugadores para equipo ${equipoId}:`, error);
            return 0;
        }
    }

    /**
     * Asigna árbitro para un horario específico
     */
    private async asignarArbitroParaHorario(
        arbitrosDisponibles: string[],
        horario: IHorarioDisponible,
        fecha: Date,
        arbitrosDisponibilidad: Map<string, IArbitroDisponibilidad>,
        configArbitraje: any
    ): Promise<string | null> {

        // Ordenar árbitros por disponibilidad
        const arbitrosOrdenados = [...arbitrosDisponibles].sort((a, b) => {
            const infoA = arbitrosDisponibilidad.get(a);
            const infoB = arbitrosDisponibilidad.get(b);

            // Prioridad: menos partidos asignados hoy
            const partidosHoyA = infoA?.disponibilidad_diaria || 0;
            const partidosHoyB = infoB?.disponibilidad_diaria || 0;

            if (partidosHoyA !== partidosHoyB) return partidosHoyA - partidosHoyB;

            // Prioridad: menos partidos asignados en total
            const partidosTotalA = infoA?.partidos_asignados || 0;
            const partidosTotalB = infoB?.partidos_asignados || 0;

            return partidosTotalA - partidosTotalB;
        });

        for (const arbitroId of arbitrosOrdenados) {
            const arbitroInfo = arbitrosDisponibilidad.get(arbitroId);

            if (!arbitroInfo) continue;

            // Verificar límite diario
            if (arbitroInfo.disponibilidad_diaria >= configArbitraje.max_partidos_diarios_arbitro) {
                continue;
            }

            // Verificar tiempo de descanso
            if (arbitroInfo.ultimo_partido) {
                const tiempoDescanso = this.calcularTiempoEntreHoras(
                    arbitroInfo.ultimo_partido.hora_fin,
                    horario.hora_inicio,
                    arbitroInfo.ultimo_partido.fecha,
                    fecha
                );

                if (tiempoDescanso < configArbitraje.tiempo_descanso_arbitro_minutos) {
                    continue;
                }
            }

            // Verificar restricción de mismo complejo
            if (configArbitraje.mismo_complejo_arbitro &&
                arbitroInfo.complejo_asignado &&
                arbitroInfo.complejo_asignado !== horario.complejo_nombre) {
                continue;
            }

            // Verificar disponibilidad del árbitro
            const arbitro = await Usuario.findById(arbitroId);
            if (arbitro && arbitro.estado === 'activo') {
                return arbitroId;
            }
        }

        return null;
    }

    /**
     * Calcula horas entre dos fechas
     */
    private calcularHorasEntreFechas(fecha1: Date, fecha2: Date): number {
        const diffMs = Math.abs(fecha2.getTime() - fecha1.getTime());
        return Math.ceil(diffMs / (1000 * 60 * 60));
    }

    /**
     * Calcula tiempo entre dos horas en minutos
     */
    private calcularTiempoEntreHoras(
        horaFin: string,
        horaInicio: string,
        fechaFin?: Date,
        fechaInicio?: Date
    ): number {
        // Si son fechas diferentes, el tiempo es suficiente
        if (fechaFin && fechaInicio && fechaFin.toDateString() !== fechaInicio.toDateString()) {
            return 1440; // 24 horas en minutos
        }

        const [h1, m1] = horaFin.split(':').map(Number);
        const [h2, m2] = horaInicio.split(':').map(Number);

        const minutosFin = h1 * 60 + m1;
        const minutosInicio = h2 * 60 + m2;

        return minutosInicio - minutosFin;
    }

    /**
     * Calcula hora de fin del partido
     */
    private calcularHoraFinPartido(
        horaInicio: string,
        duracionPartido: number,
        tiempoEntrePartidos: number
    ): string {
        const [horas, minutos] = horaInicio.split(':').map(Number);
        const fecha = new Date();
        fecha.setHours(horas, minutos, 0, 0);

        fecha.setMinutes(fecha.getMinutes() + duracionPartido + tiempoEntrePartidos);

        return `${fecha.getHours().toString().padStart(2, '0')}:${fecha.getMinutes().toString().padStart(2, '0')}`;
    }

    /**
     * Determina el turno según la hora
     */
    private determinarTurno(horaInicio: string): 'mañana' | 'tarde' | 'noche' {
        const hora = parseInt(horaInicio.split(':')[0]);

        if (hora >= 6 && hora < 12) return 'mañana';
        if (hora >= 12 && hora < 19) return 'tarde';
        return 'noche';
    }

    /**
     * Genera un código único para partidos
     */
    generarCodigoPartido(ligaId: string, fecha: Date, consecutivo: number): string {
        const fechaStr = fecha.toISOString().split('T')[0].replace(/-/g, '');
        const consecutivoStr = consecutivo.toString().padStart(3, '0');
        return `PT-${ligaId.substring(0, 3)}-${fechaStr}-${consecutivoStr}`;
    }
}