import { Router } from 'express'
import { authController } from '../controller/authController.js'
import { redirectIfAuthenticated } from '../middleware/authMiddleware.js'

export const authRouter = Router()

authRouter.get('/login', redirectIfAuthenticated, authController.showLogin)
authRouter.post('/login', redirectIfAuthenticated, authController.login)
authRouter.post('/logout', authController.logout)
