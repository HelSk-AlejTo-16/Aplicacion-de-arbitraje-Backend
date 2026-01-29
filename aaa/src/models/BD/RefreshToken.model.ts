// src/models/BD/RefreshToken.model.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IRefreshToken extends Document {
  usuarioId: mongoose.Types.ObjectId;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  deviceInfo?: {
    userAgent?: string;
    ip?: string;
    device?: string;
  };
}

const RefreshTokenSchema = new Schema<IRefreshToken>(
  {
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
      index: true, // Índice para búsquedas rápidas por usuario
    },
    token: {
      type: String,
      required: true,
      unique: true, // No puede haber tokens duplicados
      index: true, // Índice para búsquedas rápidas por token
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true, // Índice para el TTL
    },
    deviceInfo: {
      userAgent: String,
      ip: String,
      device: String,
    },
  },
  {
    timestamps: true, // Agrega createdAt y updatedAt automáticamente
    collection: 'refresh_tokens',
  }
);

// ⭐ TTL Index - MongoDB eliminará automáticamente documentos expirados
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Índice compuesto para búsquedas por usuario y token
RefreshTokenSchema.index({ usuarioId: 1, token: 1 });

// Método para verificar si el token ha expirado
RefreshTokenSchema.methods.isExpired = function (): boolean {
  return this.expiresAt < new Date();
};

// Método estático para limpiar tokens expirados manualmente
RefreshTokenSchema.statics.limpiarTokensExpirados = async function (): Promise<number> {
  const result = await this.deleteMany({
    expiresAt: { $lt: new Date() },
  });
  return result.deletedCount || 0;
};

// Método estático para revocar todos los tokens de un usuario
RefreshTokenSchema.statics.revocarTodosPorUsuario = async function (
  usuarioId: string
): Promise<number> {
  const result = await this.deleteMany({ usuarioId });
  return result.deletedCount || 0;
};

const RefreshToken = mongoose.model<IRefreshToken>('RefreshToken', RefreshTokenSchema);

export default RefreshToken;