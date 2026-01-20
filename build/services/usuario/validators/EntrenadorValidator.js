"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntrenadorValidator = void 0;
class EntrenadorValidator {
    validarDatosEntrenador(datos) {
        if (!datos) {
            return { valido: false, errores: ['No se recibieron datos para validar.'] };
        }
        const errores = [];
        //
        const certificaciones = datos.certificaciones || datos.datos_especificos?.certificaciones;
        const datos_personales = datos.datos_personales;
        const equipos_asignados = datos.equipos_asignados || datos.datos_especificos?.equipos_asignados;
        // 3. VALIDACIONES DE DATOS PERSONALES
        if (!datos_personales) {
            errores.push('Faltan los datos personales');
        }
        else {
            if (!datos_personales.telefono) {
                errores.push('El teléfono es requerido');
            }
            if (!datos_personales.sexo) {
                errores.push('El sexo es requerido para entrenadores');
            }
            // Validación de lugar de residencia (opcional pero recomendado)
            if (datos_personales.lugar_residencia) {
                const validacionResidencia = this.validarLugarResidencia(datos_personales.lugar_residencia);
                if (!validacionResidencia.valido && validacionResidencia.errores) {
                    errores.push(...validacionResidencia.errores);
                }
            }
            // Validación de CURP compleja (igual que el organizador)
            if (datos_personales.curp && datos_personales.sexo) {
                try {
                    const validacionCURP = this.validarCURPCompleto(datos_personales.curp, datos_personales.nombre || '', datos_personales.apellido_p || '', datos_personales.apellido_m || '', datos_personales.fecha_nacimiento ? new Date(datos_personales.fecha_nacimiento) : new Date(), datos_personales.sexo);
                    if (!validacionCURP.valido && validacionCURP.errores) {
                        errores.push(`CURP inválido: ${validacionCURP.errores.join(', ')}`);
                    }
                }
                catch (error) {
                    console.error('Error validando CURP del entrenador:', error);
                    errores.push('Error interno al validar el CURP');
                }
            }
        }
        // 4. VALIDACIONES DE CERTIFICACIONES
        if (!certificaciones) {
            errores.push('Faltan los datos de certificaciones');
        }
        else {
            const validacionCertificaciones = this.validarCertificaciones(certificaciones);
            if (!validacionCertificaciones.valido && validacionCertificaciones.errores) {
                errores.push(...validacionCertificaciones.errores);
            }
        }
        // 5. VALIDACIÓN DE EQUIPOS ASIGNADOS (Opcional)
        if (equipos_asignados && !Array.isArray(equipos_asignados)) {
            errores.push('Los equipos asignados deben ser un array');
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    /**
     * Valida los datos de certificaciones del entrenador
     */
    validarCertificaciones(certificaciones) {
        const errores = [];
        // Número de licencia (obligatorio)
        if (!certificaciones.numero_licencia?.trim()) {
            errores.push('El número de licencia es requerido');
        }
        else if (certificaciones.numero_licencia.trim().length < 5) {
            errores.push('El número de licencia debe tener al menos 5 caracteres');
        }
        // Nivel (opcional pero con validación)
        if (certificaciones.nivel) {
            const nivelesValidos = ['basico', 'intermedio', 'avanzado', 'profesional', 'elite'];
            const nivelNormalizado = certificaciones.nivel.toString().toLowerCase().trim();
            if (!nivelesValidos.includes(nivelNormalizado)) {
                errores.push(`El nivel debe ser uno de: ${nivelesValidos.join(', ')}`);
            }
        }
        // Especialidad (opcional pero con validación)
        if (certificaciones.especialidad) {
            const especialidadesValidas = [
                'futbol', 'futbol_sala', 'preparacion_fisica',
                'porteros', 'tactica', 'infantil', 'juvenil'
            ];
            const especialidadNormalizada = certificaciones.especialidad.toString().toLowerCase().trim();
            if (!especialidadesValidas.includes(especialidadNormalizada)) {
                errores.push(`La especialidad debe ser una de: ${especialidadesValidas.join(', ')}`);
            }
        }
        // Documento de certificación (opcional)
        if (certificaciones.documento_certificacion &&
            typeof certificaciones.documento_certificacion === 'string' &&
            certificaciones.documento_certificacion.trim().length > 0) {
            // Validar que sea una URL válida o un path
            const urlPattern = /^(https?:\/\/|gs:\/\/)/;
            if (!urlPattern.test(certificaciones.documento_certificacion)) {
                // Si no es URL, asumimos que es un path local (permitido)
                console.log('📄 Documento de certificación: path local detectado');
            }
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    /**
     * Validación completa del CURP (igual que OrganizadorValidator)
     */
    validarCURPCompleto(curp, nombre, apellidoP, apellidoM, fechaNacimiento, sexo) {
        const errores = [];
        if (!this.validarFormatoCURP(curp)) {
            errores.push('El formato del CURP no es válido');
            return { valido: false, errores };
        }
        // Validación básica para evitar crash si faltan datos
        if (!nombre || !apellidoP || !apellidoM) {
            return { valido: true }; // O false, según tu nivel de estrictez
        }
        try {
            curp = curp.toUpperCase();
            const curpApellidoP = curp.substring(0, 2);
            const curpApellidoM = curp.charAt(2);
            const curpNombre = curp.charAt(3);
            const curpFecha = curp.substring(4, 10);
            const curpSexo = curp.charAt(10);
            const primeraLetraApellidoP = this.obtenerPrimeraLetra(apellidoP);
            const primeraVocalApellidoP = this.obtenerPrimeraVocal(apellidoP);
            if (curpApellidoP.charAt(0) !== primeraLetraApellidoP) {
                errores.push(`Primera letra apellido paterno: Esperado ${primeraLetraApellidoP}, En CURP: ${curpApellidoP.charAt(0)}`);
            }
            if (curpApellidoP.charAt(1) !== primeraVocalApellidoP) {
                errores.push(`Primera vocal apellido paterno: Esperado ${primeraVocalApellidoP}, En CURP: ${curpApellidoP.charAt(1)}`);
            }
            const primeraLetraApellidoM = this.obtenerPrimeraLetra(apellidoM);
            if (curpApellidoM !== primeraLetraApellidoM) {
                errores.push(`Inicial apellido materno: Esperado ${primeraLetraApellidoM}, En CURP: ${curpApellidoM}`);
            }
            const primeraLetraNombre = this.obtenerPrimeraLetra(nombre);
            if (curpNombre !== primeraLetraNombre) {
                errores.push(`Inicial nombre: Esperado ${primeraLetraNombre}, En CURP: ${curpNombre}`);
            }
            const año = fechaNacimiento.getUTCFullYear();
            const mes = String(fechaNacimiento.getUTCMonth() + 1).padStart(2, '0');
            const dia = String(fechaNacimiento.getUTCDate()).padStart(2, '0');
            const añoCorto = String(año).substring(2, 4);
            const fechaEsperada = `${añoCorto}${mes}${dia}`;
            if (curpFecha !== fechaEsperada) {
                errores.push(`Fecha nacimiento: Esperado ${fechaEsperada}, En CURP: ${curpFecha}`);
            }
            if (curpSexo !== sexo) {
                errores.push(`Sexo: Esperado ${sexo}, En CURP: ${curpSexo}`);
            }
        }
        catch (e) {
            console.error("Error calculando CURP del entrenador", e);
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarFormatoCURP(curp) {
        if (!curp)
            return false;
        const curpRegex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
        return curpRegex.test(curp);
    }
    /**
     * Validación del lugar de residencia
     */
    validarLugarResidencia(lugar_residencia) {
        if (!lugar_residencia) {
            return { valido: false, errores: ['El lugar de residencia es obligatorio'] };
        }
        const errores = [];
        if (!lugar_residencia.calle?.trim()) {
            errores.push('La calle es obligatoria');
        }
        if (!lugar_residencia.municipio?.trim()) {
            errores.push('El municipio es obligatorio');
        }
        if (!lugar_residencia.estado?.trim()) {
            errores.push('El estado es obligatorio');
        }
        if (!lugar_residencia.pais?.trim()) {
            errores.push('El país es obligatorio');
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    /**
     * Métodos auxiliares para CURP
     */
    obtenerPrimeraLetra(texto) {
        if (!texto)
            return 'X';
        texto = texto.toUpperCase().trim();
        texto = texto.replace(/Ñ/g, 'X');
        texto = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return texto.charAt(0);
    }
    obtenerPrimeraVocal(texto) {
        if (!texto)
            return 'X';
        texto = texto.toUpperCase().trim();
        texto = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const vocales = ['A', 'E', 'I', 'O', 'U'];
        for (let i = 1; i < texto.length; i++) {
            if (vocales.includes(texto.charAt(i))) {
                return texto.charAt(i);
            }
        }
        return 'X';
    }
}
exports.EntrenadorValidator = EntrenadorValidator;
exports.default = new EntrenadorValidator();
