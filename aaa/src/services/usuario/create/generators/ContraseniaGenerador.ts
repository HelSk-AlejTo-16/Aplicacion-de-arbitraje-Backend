import crypto from 'crypto';

export const generarContraseniaTemporal =(longitud: number = 10): string => {

return crypto.randomBytes(Math.ceil(longitud / 2))
.toString('hex')
.slice(0, longitud);
}