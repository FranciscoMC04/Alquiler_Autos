import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import cookieParser from 'cookie-parser'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const app = express()
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.disable('x-powered-by')
app.set('views', path.join(__dirname, '../view'))
app.set('view engine', 'ejs')
app.use(express.static(path.join(__dirname, '../public')))

app.use((req, res, next) => {
  res.locals.user = null
  next()
})
