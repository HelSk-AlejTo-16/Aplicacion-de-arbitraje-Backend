 import Liga from "../../../models/BD/Liga";
 
 
 class getLigaService{
 /**
     * Obtiene el detalle completo de una liga con información poblada.
     */
    async obtenerDetalleLiga(id: string) {
        const liga = await Liga.findById(id)
            //.populate('equipos_inscritos')
           // .populate('categorias_permitidas')
           //.populate('arbitros_inscritos')
           // .populate('canchas_previstas')
            .lean();
        
        return liga;
    }

    /**
     * Obtiene todas las ligas de un organizador específico.
     */
    async obtenerLigasPorOrganizador(claveOrganizador: string) {
        return await Liga.find({ id_organizador: claveOrganizador })
            .sort({ fecha_creacion: -1 })
            .lean();
    }

    /**
     * Obtiene ligas filtradas por estado.
     */
    async obtenerLigasPorEstado(estado: 'activa' | 'inactiva' | 'finalizada' | 'en_progreso') {
        return await Liga.find({ estado })
            .sort({ fecha_creacion: -1 })
            .lean();
    }

    /**
     * Obtiene ligas por temporada.
     */
    async obtenerLigasPorTemporada(temporada: string) {
        return await Liga.find({ temporada })
            .sort({ fecha_creacion: -1 })
            .lean();
    }

    /**
     * Obtiene todas las ligas (con paginación opcional).
     */
    async obtenerTodasLasLigas(limite?: number, pagina?: number) {
        const skip = pagina && limite ? (pagina - 1) * limite : 0;
        const query = Liga.find().sort({ fecha_creacion: -1 });
        
        if (limite) {
            query.limit(limite).skip(skip);
        }
        
        return await query.lean();
    }
}
export default new getLigaService();