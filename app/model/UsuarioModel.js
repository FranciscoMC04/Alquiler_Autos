import bcrypt from 'bcrypt'
import { connection } from '../database/connection.js'

export class UsuarioModel {
    static async ensureSchema() {
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS usuario (
                usuario_id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                nombre VARCHAR(100) NOT NULL,
                activo TINYINT(1) NOT NULL DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `)
    }

    static async ensureDefaultAdmin({ username, password, nombre }) {
        const [rows] = await connection.execute(
            'SELECT usuario_id FROM usuario WHERE username = ?',
            [username]
        )
        if (rows.length > 0) return

        const passwordHash = await bcrypt.hash(password, 10)
        await connection.execute(
            'INSERT INTO usuario (username, password_hash, nombre) VALUES (?, ?, ?)',
            [username, passwordHash, nombre]
        )
        console.log(`Usuario admin creado: ${username}`)
    }

    static async findByUsername(username) {
        const [rows] = await connection.execute(
            'SELECT * FROM usuario WHERE username = ? AND activo = 1',
            [username]
        )
        return rows[0] || null
    }

    static async verifyCredentials({ username, password }) {
        const user = await this.findByUsername(username)
        if (!user) return { ok: false, reason: 'invalid_credentials' }

        const match = await bcrypt.compare(password, user.password_hash)
        if (!match) return { ok: false, reason: 'invalid_credentials' }

        return {
            ok: true,
            user: {
                id: user.usuario_id,
                username: user.username,
                nombre: user.nombre
            }
        }
    }
}
