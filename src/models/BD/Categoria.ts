// models/Categoria.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICategoria extends Document {
  
  nombre_categoria: string;
  codigo_categoria: 'SUB-7' | 'SUB-9' | 'SUB-11' | 
                    'SUB-13-M' | 'SUB-13-F' |
                    'SUB-15-M' | 'SUB-15-F' | 
                    'SUB-17-M' | 'SUB-17-F' | 
                    'LIBRE-M'|'LIBRE-F'| 'VETERANOS-F'| 'VETERANOS-M';

  configuracion_edad: {
    edad_minima: number;
    descripcion_edad: string;
    edad_maxima: number;
  };
  configuracion_juego: {
    duracion_partido: string;
    tamaño_cancha?: string;
    tamaño_balon: number;
    tipo_partido: number; //futbol 7 o futbol 11
  };
  descripcion: string;
  genero?: 'masculino' | 'femenino' | 'mixto';
  activa: boolean; // AGREGADO
  orden: number;   // AGREGADO

  //estado: 'activa' | 'inactiva';
}

const categoriaSchema = new Schema<ICategoria>({
 
  nombre_categoria: {
    type: String,
    required: true
  },
  codigo_categoria:{
  type: String,
  enum: ['SUB-7', 'SUB-9', 'SUB-11', 
           'SUB-13-M', 'SUB-13-F',
           'SUB-15-M', 'SUB-15-F', 
           'SUB-17-M', 'SUB-17-F',
           'LIBRE-M','LIBRE-F', 'VETERANOS-M','VETERANOS-F']
},

  configuracion_edad: {
    edad_minima: {
      type: Number,
      required: true,
    },
    edad_maxima: {
      type: Number,
      required: true,
    },
    descripcion_edad:{
      type: String,
      required: true,
    }
  },
  configuracion_juego: {
    duracion_partido: {
      type: String,
      required: true
    },
    tamaño_cancha: {
      type: String,
      required: true
    },
    tamaño_balon: {
      type: Number,
      required: false
    },
    tipo_partido:{
      type: String,
      required: true,
    }
  },
  descripcion: {
    type: String,
    required: true
  },
 genero:{
  type: String,
  enum: ['masculino', 'femenino', 'mixto'],
  default: 'mixto',
 },
 activa: {
    type: Boolean,
    default: true
  },
  orden: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});
// ÍNDICES
categoriaSchema.index({ codigo_categoria: 1 }, { unique: true });
categoriaSchema.index({ activa: 1, orden: 1 });
categoriaSchema.index({ tipo_futbol: 1, nivel: 1 });

// MÉTODO: Verificar si un jugador con cierta edad puede participar
categoriaSchema.methods.puedeParticiparPorEdad = function(edad: number): boolean {
  return edad >= this.configuracion_edad.edad_minima &&
         edad <= this.configuracion_edad.edad_maxima;
};


// MÉTODO ESTÁTICO: Obtener por tipo de fútbol
categoriaSchema.statics.obtenerPorTipo = function(tipo: string) {
  return this.find({ 
    tipo_partido: tipo, 
    activa: true 
  }).sort({ orden: 1 });
};

// MÉTODO ESTÁTICO: Buscar categoría apropiada para un jugador
categoriaSchema.statics.buscarParaJugador = function(edad: number, genero?: string) {
  const filtro: any = {
    activa: true,
    'configuracion_edad.edad_minima': { $lte: edad },
    'configuracion_edad.edad_maxima': { $gte: edad }
  };
  
  if (genero && genero !== 'mixto') {
    filtro.$or = [
      { genero: genero },
      { genero: 'mixto' }
    ];
  }
  
  return this.find(filtro).sort({ orden: 1 });
};


export default mongoose.model<ICategoria>('Categoria', categoriaSchema);