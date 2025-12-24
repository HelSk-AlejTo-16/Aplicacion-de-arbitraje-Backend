import Cancha, { ICancha } from "../../models/BD/Cancha";
import Complejo, { IComplejo } from "../../models/BD/Complejo";
// 1. Definimos un tipo para los días permitidos
type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo';
class ComplejoService {
    /**
     * Genera un array de strings con rangos de una hora.
     * Ejemplo: (8, 10) => ["08:00 - 09:00", "09:00 - 10:00"]
     */
    private generarIntervalos(horaInicio: number, horaFin: number): string[] {
        const intervalos: string[] = [];
        if (horaInicio >= horaFin) return [];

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
    async agregarLugar(complejoData: any, canchas: any[]) {
        const nuevoComplejo = await Complejo.create(complejoData);

        if (canchas && canchas.length > 0) {
            const canchasProcesadas = canchas.map(cancha => {
                const config = cancha.configuracion_horarios || {};
                const turnos: any = {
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
            await Cancha.insertMany(canchasProcesadas);
        }
        return nuevoComplejo;
    }

    /**
     * Actualiza los datos generales de un complejo.
     */
    async actualizarComplejo(id: string, data: Partial<IComplejo>) {
        return await Complejo.findByIdAndUpdate(id, data, { new: true });
    }


    async actualizarCancha(id: string, idComplejo: string, data: any) {
        const canchaExistente = await Cancha.findById(id);
        if (!canchaExistente) throw new Error("Cancha no encontrada");

        const config = data.configuracion_horarios || {};
        const dias: DiaSemana[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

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

        return await Cancha.findByIdAndUpdate(id, canchasProcesadas, { new: true });
    }


    async insertarCancha(idComplejo: string, data: any) {
        const config = data.configuracion_horarios || {};
        const turnos: any = {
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

        return await Cancha.insertMany(canchasProcesadas);
    }

    
    /**
     * Obtiene la información de un complejo y lista todas sus canchas asociadas.
     */
    async obtenerDetalleComplejo(id: string) {
        const complejo = await Complejo.findById(id).lean();
        if (!complejo) return null;
        const canchas = await Cancha.find({ id_complejo: id });
        return { ...complejo, canchas };
    }

    /**
     * Obtiene el detalle de una sola cancha incluyendo la información de su complejo (Populate).
     */
    async obtenerDetalleCancha(id: string) {
        return await Cancha.findById(id).populate('id_complejo');
    }

    /**
     * Lista complejos por organización, opcionalmente incluyendo sus canchas.
     */
    async obtenerComplejosPorOrg(clave: string, conCanchas: boolean) {
        const complejos = await Complejo.find({ clave_organizacion: clave }).lean();
        if (conCanchas) {
            return await Promise.all(complejos.map(async (comp) => {
                const canchas = await Cancha.find({ id_complejo: comp._id });
                return { ...comp, canchas };
            }));
        }
        return complejos;
    }

    /**
     * Baja lógica de un complejo y todas sus canchas vinculadas.
     */
    async bajaComplejo(id: string) {
        await Cancha.updateMany({ id_complejo: id }, { estado: 'inactiva' });
        return await Complejo.findByIdAndUpdate(id, { estado: 'inactivo' }, { new: true });
    }

    /**
     * Baja lógica de una sola cancha.
     */
    async bajaCancha(id: string) {
        return await Cancha.findByIdAndUpdate(id, { estado: 'inactiva' }, { new: true });
    }
}

export const complejoService = new ComplejoService();