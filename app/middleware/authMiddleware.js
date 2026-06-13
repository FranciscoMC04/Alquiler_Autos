import jwt from 'jsonwebtoken'
import { SECRET } from '../public/utils/jwt.js'

const PUBLIC_PATHS = ['/login']

export function requireAuth(req, res, next) {
    if (PUBLIC_PATHS.includes(req.path)) return next()
    if (req.path.startsWith('/css/') || req.path.startsWith('/js/')) return next()

    const token = req.cookies?.session_token
    if (!token) {
        return res.redirect('/login')
    }

    try {
        const decoded = jwt.verify(token, SECRET)
        if (decoded.type !== 'session') throw new Error('invalid token type')
        req.user = decoded
        res.locals.user = decoded
        next()
    } catch {
        res.clearCookie('session_token', { path: '/' })
        return res.redirect('/login')
    }
}

export function redirectIfAuthenticated(req, res, next) {
    const token = req.cookies?.session_token
    if (!token) return next()

    try {
        const decoded = jwt.verify(token, SECRET)
        if (decoded.type === 'session') {
            return res.redirect('/')
        }
    } catch {
        res.clearCookie('session_token', { path: '/' })
    }
    next()
}

export function createSessionToken(user) {
    return jwt.sign(
        {
            type: 'session',
            id: user.id,
            username: user.username,
            nombre: user.nombre
        },
        SECRET,
        { expiresIn: process.env.SESSION_EXPIRES || '8h' }
    )
}
