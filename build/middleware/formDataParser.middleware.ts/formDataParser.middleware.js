"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseFormDataToNested = void 0;
/**
 * Middleware que convierte campos con notación de puntos en objetos anidados
 * Ejemplo: "datos_personales.nombre" -> { datos_personales: { nombre: "..." } }
 */
const parseFormDataToNested = (req, res, next) => {
    console.log("Parse de chava");
    console.log(req.body);
    if (!req.body) {
        return next();
    }
    console.log('🔄 Convirtiendo form-data plano a objetos anidados...');
    console.log(req.body);
    const nested = {};
    for (const key in req.body) {
        if (key.includes('.')) {
            // Tiene notación de puntos, convertir a anidado
            const parts = key.split('.');
            let current = nested;
            for (let i = 0; i < parts.length - 1; i++) {
                const part = parts[i].trim();
                if (!current[part]) {
                    current[part] = {};
                }
                current = current[part];
            }
            const lastPart = parts[parts.length - 1].trim();
            current[lastPart] = req.body[key];
        }
        else {
            // No tiene puntos, copiar directo
            nested[key] = req.body[key];
        }
    }
    req.body = nested;
    next();
};
exports.parseFormDataToNested = parseFormDataToNested;
