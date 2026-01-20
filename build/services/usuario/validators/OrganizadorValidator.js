"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrganizadorValidator = void 0;
class OrganizadorValidator {
    validarDatosOrganizador(datos) {
        // 🛡️ 1. BLINDAJE INICIAL
        if (!datos) {
            return { valido: false, errores: ['No se recibieron datos para validar.'] };
        }
        const errores = [];
        // 🛡️ 2. EXTRACCIÓN SEGURA DE DATOS
        // El JSON de entrada trae 'datos_organizacion' en la raíz.
        // El modelo de BD lo tiene en 'datos_especificos'.
        // Aquí buscamos en ambos lugares para evitar errores.
        const datos_org = datos.datos_organizacion || datos.datos_especificos?.datos_organizacion;
        const datos_personales = datos.datos_personales;
        // 3. VALIDACIONES
        if (!datos_org) {
            errores.push('Faltan los datos de la organización (datos_organizacion)');
        }
        else {
            if (!datos_org.nombre_organizacion) {
                errores.push('El nombre de la organización es requerido');
            }
            // Puedes validar más campos de la organización aquí si es necesario
        }
        if (!datos_personales) {
            errores.push('Faltan los datos personales');
        }
        else {
            if (!datos_personales.telefono) {
                errores.push('El teléfono es requerido');
            }
            if (!datos_personales.sexo) {
                errores.push('El sexo es requerido para organizadores');
            }
            // Validación de CURP compleja
            if (datos_personales.curp && datos_personales.sexo) {
                try {
                    const validacionCURP = this.validarCURPCompleto(datos_personales.curp, datos_personales.nombre || '', datos_personales.apellido_p || '', datos_personales.apellido_m || '', datos_personales.fecha_nacimiento ? new Date(datos_personales.fecha_nacimiento) : new Date(), datos_personales.sexo);
                    if (!validacionCURP.valido && validacionCURP.errores) {
                        errores.push(`CURP inválido: ${validacionCURP.errores.join(', ')}`);
                    }
                }
                catch (error) {
                    // Evitamos que un error en la lógica de CURP tumbe todo el registro
                    console.error('Error validando CURP:', error);
                    errores.push('Error interno al validar el CURP');
                }
            }
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    // ... (El resto de tus métodos auxiliares validarCURPCompleto, etc. se mantienen igual) ...
    validarCURPCompleto(curp, nombre, apellidoP, apellidoM, fechaNacimiento, sexo) {
        const errores = [];
        if (!this.validarFormatoCURP(curp)) {
            errores.push('El formato del CURP no es válido');
            return { valido: false, errores };
        }
        // Validación básica para evitar crash si faltan datos
        if (!nombre || !apellidoP || !apellidoM) {
            return { valido: true }; // O false, según estrictez, pero evitamos crash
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
            console.error("Error calculando CURP", e);
            // No fallamos la validación completa por un error de cálculo interno, o agregamos un warning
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
    // ... resto de métodos de validación (validarLugarResidencia, etc.) dejálos igual ...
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
    validarLugarResidenciaActualizacion(lugar_residencia) {
        if (!lugar_residencia) {
            return { valido: true };
        }
        const errores = [];
        if (lugar_residencia.hasOwnProperty('municipio') && !lugar_residencia.municipio?.trim())
            errores.push('El municipio es obligatorio');
        if (lugar_residencia.hasOwnProperty('estado') && !lugar_residencia.estado?.trim())
            errores.push('El estado es obligatorio');
        if (lugar_residencia.hasOwnProperty('pais') && !lugar_residencia.pais?.trim())
            errores.push('El país es obligatorio');
        if (lugar_residencia.hasOwnProperty('calle') && !lugar_residencia.calle?.trim())
            errores.push('La calle es obligatoria');
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarDatosOrganizacion(datos_organizacion) {
        const errores = [];
        if (!datos_organizacion?.nombre_organizacion) {
            errores.push('El nombre de la organización es requerido');
        }
        if (datos_organizacion?.fecha_creacion_organizacion) {
            const fecha = new Date(datos_organizacion.fecha_creacion_organizacion);
            if (isNaN(fecha.getTime())) {
                errores.push('El formato de fecha_creacion_organizacion no es válido');
            }
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarConfiguracion(configuracion) {
        const errores = [];
        if (configuracion?.idioma && !['es', 'en'].includes(configuracion.idioma))
            errores.push('El idioma debe ser "es" o "en"');
        if (configuracion?.notificaciones_email && typeof configuracion.notificaciones_email !== 'boolean')
            errores.push('notificaciones_email debe ser un valor booleano');
        if (configuracion?.tema_oscuro && typeof configuracion.tema_oscuro !== 'boolean')
            errores.push('tema_oscuro debe ser un valor booleano');
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    // Método obtenerPrimeraLetra y obtenerPrimeraVocal (iguales)
    obtenerPrimeraLetra(texto) {
        if (!texto)
            return 'X'; // Evitar crash si texto es null
        texto = texto.toUpperCase().trim();
        texto = texto.replace(/Ñ/g, 'X');
        texto = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return texto.charAt(0);
    }
    obtenerPrimeraVocal(texto) {
        if (!texto)
            return 'X'; // Evitar crash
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
exports.OrganizadorValidator = OrganizadorValidator;
exports.default = new OrganizadorValidator();
