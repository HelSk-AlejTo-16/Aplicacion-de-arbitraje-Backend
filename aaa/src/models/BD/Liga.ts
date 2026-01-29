// models/Liga.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILiga extends Document {
  _id: Types.ObjectId;
  id_organizador: string;
  nombre_liga: string;
  temporada: string;
  ubicacion: {
    tipo: 'Municipal' | 'Estatal' | 'Pais';
    municipio?: string;
    estado?: string;
  };
  fechas: {
    inicio: Date;
    termino: Date;
    inscripcion_inicio?: Date;
    inscripcion_termino?: Date;
  };
  configuracion: {
    puntos_por_victoria: number;
    puntos_por_empate: number;
    puntos_por_derrota: number;
    duracion_partido_minutos: number;
    reglamento_especial?: string;
  };
  
  estado: 'activa' | 'inactiva' | 'finalizada' | 'en_progreso';
  equipos_inscritos?: string[],//Types.ObjectId[]; //¿Cuántos equipos jugarán?
  categorias_permitidas: Types.ObjectId[]; //¿qué categorías son permitidas?
  arbitros_inscritos:string[],// Types.ObjectId[]; // ¿Qué árbitros estarán para esta Liga?
  canchas_previstas :mongoose.Types.ObjectId[], //¿Que canchas se podrán usar en toda la liga?
  tipo_calendario: 'fin_de_semana' | 'entre_semana' | 'mixto';

}

const ligaSchema = new Schema<ILiga>({
  id_organizador: {
    type: String,
   
    required: true
  },
  nombre_liga: {
    type: String,
    required: true
  },
  temporada: {
    type: String,
    required: true
  },
  ubicacion: {
    tipo: {
      type: String,
      enum: ['Municipal', 'Estatal', 'Pais'],
      required: true
    },
    municipio: String,
    estado: String
  },
  fechas: {
    inicio: {
      type: Date,
      required: true
    },
    termino: {
      type: Date,
      required: true
    },
    inscripcion_inicio: Date,
    inscripcion_termino: Date
  },
  configuracion: {
    puntos_por_victoria: {
      type: Number,
      default: 3
    },
    puntos_por_empate: {
      type: Number,
      default: 1
    },
    puntos_por_derrota: {
      type: Number,
      default: 0
    },
    duracion_partido_minutos: {
      type: Number,
      default: 60
    },
    reglamento_especial: String
  },
  categorias_permitidas: [{
    type:Schema.Types.ObjectId,
    ref: 'categorias',
    required: true
  }],
  tipo_calendario: {
      type: String,
      enum: ['fin_de_semana', 'entre_semana', 'mixto'],
      default: 'fin_de_semana'
    },

  arbitros_inscritos:[{
    type: String,
    //ref: 'arbitros', //Tipo_Usuario, corregir después

  }],
  canchas_previstas:[{
    type:Schema.Types.ObjectId,
   ref: 'canchas',
  
  }],

  estado: {
    type: String,
    enum: ['activa', 'inactiva', 'finalizada', 'en_progreso'],
    default: 'activa'
  },
  equipos_inscritos: [{
    type: String,
    //ref: 'Equipo',
    
    require:false
  }],


}, {
  timestamps: true
});


export default mongoose.model<ILiga>('Liga', ligaSchema);