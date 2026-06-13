import { connection } from "../database/connection.js"

export class autoReservaModel {
    static routeName = 'auto-reserva';

    static async getAll({ page, limit }) {
        const limitInt = parseInt(limit, 10) || 5;
        const offsetInt = ((parseInt(page, 10) || 1) - 1) * limitInt;
        const [rows] = await connection.execute(
            `SELECT ra.*, r.cliente_id, r.agencia_id, r.fecha_inicio, r.fecha_fin, r.entregado
             FROM reserva_automovil ra
             LEFT JOIN reserva r ON ra.reserva_id = r.reserva_id
             LIMIT ${limitInt} OFFSET ${offsetInt}`
        );
        const [[{ total }]] = await connection.execute(
            'SELECT COUNT(*) AS total FROM reserva_automovil'
        );
        return {
            data: rows,
            total,
            page: parseInt(page, 10),
            pages: Math.ceil(total / limitInt)
        };
    }

    static async search({ query, page, limit }) {
        const limitInt = parseInt(limit, 10) || 5;
        const offsetInt = ((parseInt(page, 10) || 1) - 1) * limitInt;
        const searchTerm = `%${query}%`;

        const [rows] = await connection.execute(
            `SELECT ra.*, r.cliente_id, r.agencia_id, r.fecha_inicio, r.fecha_fin, r.entregado
             FROM reserva_automovil ra
             LEFT JOIN reserva r ON ra.reserva_id = r.reserva_id
             WHERE ra.placa LIKE ?
             LIMIT ${limitInt} OFFSET ${offsetInt}`,
            [searchTerm]
        );

        const [[{ total }]] = await connection.execute(
            `SELECT COUNT(*) AS total FROM reserva_automovil WHERE placa LIKE ?`,
            [searchTerm]
        );
        return {
            data: rows,
            total,
            page: parseInt(page, 10),
            pages: Math.ceil(total / limitInt),
            search: query
        };
    }

    static async create({ input }) {
        const { cliente_id, agencia_id, placa, precio, gasolina, fecha_inicio, fecha_final } = input

        const toMysqlDatetime = (value) => {
            if (!value) return value
            const normalized = value.replace('T', ' ')
            return normalized.length === 16 ? `${normalized}:00` : normalized
        }

        try {
            const [exists] = await connection.query('SELECT placa FROM automovil WHERE placa=?', [placa])
            if (exists.length === 0) return { ok: false, reason: 'auto_not_found' }

            const [active] = await connection.execute(
                `SELECT ra.placa FROM reserva_automovil ra
                 INNER JOIN reserva r ON ra.reserva_id = r.reserva_id
                 WHERE ra.placa = ? AND r.entregado = 0`,
                [placa]
            )
            if (active.length > 0) return { ok: false, reason: 'auto_reserved' }

            const [resResult] = await connection.execute(
                'INSERT INTO reserva (cliente_id, agencia_id, fecha_inicio, fecha_fin, precio_total, entregado) VALUES (?, ?, ?, ?, ?, 0)',
                [cliente_id, agencia_id, toMysqlDatetime(fecha_inicio), toMysqlDatetime(fecha_final), precio]
            )
            const reserva_id = resResult.insertId

            await connection.execute(
                'INSERT INTO reserva_automovil (reserva_id, placa, precio_alquiler, litros_inicial) VALUES (?, ?, ?, ?)',
                [reserva_id, placa, precio, gasolina]
            )
            return { ok: true }
        } catch (e) {
            console.error(e)
            return { ok: false, reason: 'unknown' }
        }
    }

    static async entregar({ placa }) {
        const [rows] = await connection.execute(
            'SELECT reserva_id FROM reserva_automovil WHERE placa = ?',
            [placa]
        )
        if (!rows[0]) return false

        await connection.execute(
            'UPDATE reserva SET entregado = 1 WHERE reserva_id = ?',
            [rows[0].reserva_id]
        )
        await connection.execute(
            'DELETE FROM reserva_automovil WHERE placa = ?',
            [placa]
        )
        return true
    }

    static async getClients() {
        const [rows] = await connection.execute(
            'SELECT cliente_id, nombre FROM cliente ORDER BY nombre'
        );
        return rows
    }

    static async getAutos() {
        const [rows] = await connection.execute(
            'SELECT placa FROM automovil ORDER BY placa'
        );
        return rows
    }

    static async getReservaAu() {
        const [rows] = await connection.execute(
            'SELECT * FROM reserva_automovil'
        );
        return rows
    }

    static async getAgencias() {
        const [rows] = await connection.execute(
            'SELECT agencia_id, nombre FROM agencia ORDER BY nombre'
        );
        return rows
    }

    static async getReserva() {
        const [rows] = await connection.execute(
            'SELECT * FROM reserva'
        );
        return rows
    }
}
