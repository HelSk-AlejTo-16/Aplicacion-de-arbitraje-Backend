// models/BD/BracketTorneo.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPartidoBracket {
  id_partido?: Types.ObjectId;  
  posicion: number;            
  equipo_local?: string;        
  equipo_visitante?: string;
  ganador?: string;            
  origen_local?: {            
    numero_ronda: number;
    posicion: number;
  };
  origen_visitante?: {           
    numero_ronda: number;
    posicion: number;
  };
}

export interface IRondaBracket {
  numero_ronda: number;
  nombre: string;              
  partidos: IPartidoBracket[];
  estado: 'pendiente' | 'en_curso' | 'completada';
}

export interface IBracketTorneo extends Document {
  _id: Types.ObjectId;
  id_liga: Types.ObjectId;
  id_categoria: string;        
  rondas: IRondaBracket[];
  estado: 'pendiente' | 'en_curso' | 'finalizado';
  campeon?: string;           
}

const PartidoBracketSchema = new Schema<IPartidoBracket>({
  id_partido:   { type: Schema.Types.ObjectId, ref: 'Partido' },
  posicion:     { type: Number, required: true },
  equipo_local: String,
  equipo_visitante: String,
  ganador:      String,
  origen_local: {
    numero_ronda: Number,
    posicion:     Number,
  },
  origen_visitante: {
    numero_ronda: Number,
    posicion:     Number,
  },
}, { _id: false });

const RondaBracketSchema = new Schema<IRondaBracket>({
  numero_ronda: { type: Number, required: true },
  nombre:       { type: String, required: true },
  partidos:     [PartidoBracketSchema],
  estado: {
    type:    String,
    enum:    ['pendiente', 'en_curso', 'completada'],
    default: 'pendiente',
  },
}, { _id: false });

const BracketTorneoSchema = new Schema<IBracketTorneo>({
  id_liga: {
    type:     Schema.Types.ObjectId,
    ref:      'Liga',
    required: true,
  },
  id_categoria: {
    type:     String,
    required: true,
  },
  rondas: [RondaBracketSchema],
  estado: {
    type:    String,
    enum:    ['pendiente', 'en_curso', 'finalizado'],
    default: 'pendiente',
  },
  campeon: String,
}, { timestamps: true });

BracketTorneoSchema.index({ id_liga: 1, id_categoria: 1 }, { unique: true });

export default mongoose.model<IBracketTorneo>('BracketTorneo', BracketTorneoSchema);