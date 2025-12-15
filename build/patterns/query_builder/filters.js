"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NumericRangeFilter = exports.BooleanPathFilter = exports.EstadoFilter = exports.SearchFilter = void 0;
const index_1 = require("./index");
class SearchFilter extends index_1.QueryDecorator {
    constructor(wrappee, searchTerm) {
        super(wrappee);
        this.searchTerm = searchTerm || '';
    }
    build() {
        const query = super.build();
        if (this.searchTerm) {
            query.$or = [
                { 'datos_personales.nombre': { $regex: this.searchTerm, $options: 'i' } },
                { 'datos_personales.apellido_p': { $regex: this.searchTerm, $options: 'i' } },
                { 'datos_personales.apellido_m': { $regex: this.searchTerm, $options: 'i' } },
                { id_usuario: { $regex: this.searchTerm, $options: 'i' } }
            ];
        }
        return query;
    }
}
exports.SearchFilter = SearchFilter;
class EstadoFilter extends index_1.QueryDecorator {
    constructor(wrappee, estado) {
        super(wrappee);
        this.estado = estado;
    }
    build() {
        const query = super.build();
        if (this.estado) {
            query.estado = this.estado;
        }
        return query;
    }
}
exports.EstadoFilter = EstadoFilter;
class BooleanPathFilter extends index_1.QueryDecorator {
    constructor(wrappee, path, value) {
        super(wrappee);
        this.path = path;
        this.value = value;
    }
    build() {
        const query = super.build();
        if (this.value !== undefined) {
            query[this.path] = this.value;
        }
        return query;
    }
}
exports.BooleanPathFilter = BooleanPathFilter;
class NumericRangeFilter extends index_1.QueryDecorator {
    constructor(wrappee, path, min, max) {
        super(wrappee);
        this.path = path;
        this.min = min;
        this.max = max;
    }
    build() {
        const query = super.build();
        if (this.min !== undefined || this.max !== undefined) {
            query[this.path] = query[this.path] || {};
            if (this.min !== undefined)
                query[this.path].$gte = this.min;
            if (this.max !== undefined)
                query[this.path].$lte = this.max;
        }
        return query;
    }
}
exports.NumericRangeFilter = NumericRangeFilter;
