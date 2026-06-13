import { UsuarioModel } from '../model/UsuarioModel.js'
import { validateLogin } from '../public/validation/authValidation.js'
import { createSessionToken } from '../middleware/authMiddleware.js'
import { userError, systemError } from '../public/utils/formErrors.js'

const SESSION_COOKIE = {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000
}

export class authController {
    static showLogin(req, res) {
        res.render('auth/login', { form: {}, error: null })
    }

    static async login(req, res) {
        const form = { username: req.body.username || '' }
        const result = validateLogin(req.body)

        if (result.error) {
            return res.status(400).render('auth/login', {
                form,
                error: userError('Ingresa usuario y contraseña.')
            })
        }

        try {
            const auth = await UsuarioModel.verifyCredentials(result.data)
            if (!auth.ok) {
                return res.status(401).render('auth/login', {
                    form,
                    error: userError('Usuario o contraseña incorrectos.')
                })
            }

            const token = createSessionToken(auth.user)
            res.cookie('session_token', token, SESSION_COOKIE)
            return res.redirect('/')
        } catch (e) {
            console.error(e)
            return res.status(500).render('auth/login', {
                form,
                error: systemError('No se pudo iniciar sesión. Intenta de nuevo.')
            })
        }
    }

    static logout(req, res) {
        res.clearCookie('session_token', { path: '/' })
        return res.redirect('/login')
    }
}
