import 'dotenv/config'
import { createRoute } from './app/routes/web.js'
import { authRouter } from './app/routes/auth.js'
import { app } from './app/server/server.js'
import { requireAuth } from './app/middleware/authMiddleware.js'
import { ClientModel } from './app/model/ClientModel.js'
import { CarsModel } from './app/model/CarsModel.js'
import { GarajeModel } from './app/model/GarajeModel.js'
import { agenciaModel } from './app/model/agenciaModel.js'
import { autoReservaModel } from './app/model/autoReservaModel.js'
import { UsuarioModel } from './app/model/UsuarioModel.js'

const createApp = async ({ models }) => {
  const port = process.env.PORT ?? 1234

  await UsuarioModel.ensureSchema()
  await UsuarioModel.ensureDefaultAdmin({
    username: process.env.ADMIN_USER || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123',
    nombre: process.env.ADMIN_NAME || 'Administrador'
  })

  app.use(authRouter)

  app.use(requireAuth)

  app.get('/', (req, res) => {
    res.render('index')
  })

  models.forEach(model => {
    const basePath = `/${model.routeName}`
    app.use(basePath, createRoute({ model }))
  })

  app.use((req, res) => {
    res.status(404).render('404')
  })

  app.listen(port, () => {
    console.log(`server listening on http://localhost:${port}`)
  })
}

createApp({ models: [ClientModel, CarsModel, GarajeModel, agenciaModel, autoReservaModel] })
