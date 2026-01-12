// models/Complejo.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IComplejo extends Document {
    _id: Types.ObjectId;
    clave_organizacion: string;
    nombre: string;
    direccion: {
        calle: string;
        numero: string;
        colonia: string;
        municipio: string;
        estado: string;
        pais: string;
        codigo_postal: string;
    };
    estado: string;
}

const complejoSchema = new Schema<IComplejo>({
    clave_organizacion: {
        type: String,
        required: true
    },
    nombre: { type: String, required: true },
    direccion: {
        calle: { type: String, required: true },
        numero: { type: String, required: true },
        colonia: { type: String, required: true },
        municipio: { type: String, required: true },
        estado: { type: String, required: true },
        pais: { type: String, required: true },
        codigo_postal: { type: String, required: true }
    },
    estado: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model<IComplejo>('Complejo', complejoSchema);