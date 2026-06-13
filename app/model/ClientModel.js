import { connection } from "../database/connection.js"
export class ClientModel {
    static routeName = 'clients';

    static async searchPagination({ query, page, limit }) {
        const limitInt = parseInt(limit, 10) || 5;
        const offsetInt = ((parseInt(page, 10) || 1) - 1) * limitInt;
        const searchTerm = `%${query}%`;

        const [rows] = await connection.execute(
            `SELECT * FROM cliente 
         WHERE dni LIKE ? OR nombre LIKE ?
         LIMIT ${limitInt} OFFSET ${offsetInt}`,
            [searchTerm, searchTerm]
        );
        const [[{ total }]] = await connection.execute(
            `SELECT COUNT(*) AS total 
         FROM cliente 
         WHERE dni LIKE ? OR nombre LIKE ?`,
            [searchTerm, searchTerm]
        );

        return {
            data: rows,
            total,
            page: parseInt(page, 10),
            pages: Math.ceil(total / limitInt),
            search: query
        };
    }
    static async getAll({ page, limit }) {

        const limitInt = parseInt(limit, 10) || 5;
        const offsetInt = ((parseInt(page, 10) || 1) - 1) * limitInt;

        const [rows] = await connection.execute(
            `SELECT * FROM cliente LIMIT ${limitInt} OFFSET ${offsetInt}`
        );

        const [[{ total }]] = await connection.execute(
            'SELECT COUNT(*) AS total FROM cliente'
        );
        return {
            data: rows,
            total,
            page: parseInt(page, 10),
            pages: Math.ceil(total / limitInt)
        };
    }
    static async isSponsorAvailable(sponsorId, excludeClientId = null) {
        if (!sponsorId) return true
        const [rows] = excludeClientId
            ? await connection.execute(
                'SELECT cliente_id FROM cliente WHERE sponsor_id = ? AND cliente_id != ?',
                [sponsorId, excludeClientId]
            )
            : await connection.execute(
                'SELECT cliente_id FROM cliente WHERE sponsor_id = ?',
                [sponsorId]
            )
        return rows.length === 0
    }

    static async create({ input }) {
        const { dni, nombre, direccion, telefono, sponsor } = input

        if (sponsor && !(await this.isSponsorAvailable(sponsor))) {
            return { ok: false, reason: 'sponsor_taken' }
        }

        try {
            await connection.query(
                'INSERT INTO cliente (dni,nombre,direccion,telefono,sponsor_id) values(?,?,?,?,?)', [dni, nombre, direccion, telefono, sponsor]
            )
            return { ok: true }
        } catch (e) {
            if (e.code === 'ER_DUP_ENTRY' && e.message.includes('dni')) {
                return { ok: false, reason: 'dni_duplicate' }
            }
            if (e.code === 'ER_DUP_ENTRY' && e.message.includes('sponsor')) {
                return { ok: false, reason: 'sponsor_taken' }
            }
            console.error(e)
            return { ok: false, reason: 'unknown' }
        }
    }
    static async update({ id, input }) {
        const { dni, nombre, direccion, telefono, sponsor } = input

        if (sponsor && sponsor === Number(id)) {
            return { ok: false, reason: 'sponsor_self' }
        }

        if (sponsor && !(await this.isSponsorAvailable(sponsor, id))) {
            return { ok: false, reason: 'sponsor_taken' }
        }

        try {
            await connection.query(
                'UPDATE cliente set dni=?, nombre=?,direccion=?,telefono=?,sponsor_id=? where cliente_id=?', [dni, nombre, direccion, telefono, sponsor, id]
            )
            return { ok: true }
        } catch (e) {
            if (e.code === 'ER_DUP_ENTRY' && e.message.includes('dni')) {
                return { ok: false, reason: 'dni_duplicate' }
            }
            if (e.code === 'ER_DUP_ENTRY' && e.message.includes('sponsor')) {
                return { ok: false, reason: 'sponsor_taken' }
            }
            console.error(e)
            return { ok: false, reason: 'unknown' }
        }
    }
    static async delete(id) {
        const [exits] = await connection.execute('Select cliente_id FROM cliente where cliente_id=?', [id]);

        if (exits[0]) {
            try {
                await connection.execute('DELETE FROM cliente where cliente_id=?', [id]);
                return true
            } catch (err) {
                return false
            }
        } else return false

        // const [rows] = await connection.execute('SELECT * FROM cliente');
        // return rows
    }
    static async findById(id) {
        const [rows] = await connection.execute('SELECT * FROM cliente where cliente_id=?', [id]);
        return rows[0];
    }
    static async validateSponsor({ input }) {
        const { sponsor } = input

        if (!sponsor) return false
        const [idSponsor] = await connection.query('Select cliente_id from cliente where dni = ? ', [sponsor])
        return idSponsor.length > 0 ? idSponsor[0].cliente_id : false;
    }
    static async searchCliente({ input }) {
        const sponsor_id = input
        if (!sponsor_id) return false
        const [DNISponsor] = await connection.query('Select dni from cliente where cliente_id = ? ', [sponsor_id])
        return DNISponsor
    }
}
