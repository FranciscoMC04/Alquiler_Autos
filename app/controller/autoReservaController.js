import { autoReservaModel } from "../model/autoReservaModel.js";
import jwt from "jsonwebtoken";
import { SECRET } from "../public/utils/jwt.js";
import { validateRAuto } from "../public/validation/reserva_automovilValidation.js";
import { reservaErrors, systemError } from "../public/utils/formErrors.js";

async function loadFormOptions() {
    const [clients, autos, reservas, agencias, reservation] = await Promise.all([
        autoReservaModel.getClients(),
        autoReservaModel.getAutos(),
        autoReservaModel.getReservaAu(),
        autoReservaModel.getAgencias(),
        autoReservaModel.getReserva()
    ])
    return { clients, autos, reservas, agencias, reservation }
}

export class autoReservaController {
    static async index(req, res) {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 5;
        const search = req.query.search || "";

        let result;

        if (search) {
            result = await autoReservaModel.search({ query: search, page, limit });
        } else {
            result = await autoReservaModel.getAll({ page, limit });
        }

        for (const car of result.data) {
            const token = jwt.sign({ placa: car.placa }, SECRET, { expiresIn: "1h" });
            car.token = token;
        }

        res.render('auto-reserva/index', {
            carsR: result.data,
            currentPage: result.page,
            totalPages: result.pages,
            search
        });
    }

    static async new(req, res) {
        const options = await loadFormOptions()
        res.render('auto-reserva/new', { ...options, form: {}, error: null })
    }

    static async create(req, res) {
        const form = { ...req.body }
        try {
            const result = validateRAuto(req.body)
            if (result.error) {
                const options = await loadFormOptions()
                return res.status(400).render('auto-reserva/new', {
                    ...options,
                    form,
                    error: reservaErrors.validation()
                })
            }
            const newResAu = await autoReservaModel.create({ input: result.data })
            if (!newResAu.ok) {
                const options = await loadFormOptions()
                const errorMap = {
                    auto_not_found: reservaErrors.auto_not_found(),
                    auto_reserved: reservaErrors.auto_reserved(),
                    unknown: reservaErrors.unknown()
                }
                return res.status(400).render('auto-reserva/new', {
                    ...options,
                    form,
                    error: errorMap[newResAu.reason] || reservaErrors.unknown()
                })
            }
            return res.redirect('/auto-reserva');
        } catch (e) {
            console.error(e)
            const options = await loadFormOptions()
            return res.status(500).render('auto-reserva/new', {
                ...options,
                form,
                error: systemError('Ocurrió un error inesperado al guardar la reserva. Intenta de nuevo.')
            })
        }
    }

    static async entregar(req, res) {
        try {
            const { token } = req.params
            const decoded = jwt.verify(token, SECRET)
            const placa = decoded.placa
            const ok = await autoReservaModel.entregar({ placa })
            if (!ok) return res.status(404).render('404')
            return res.redirect('/auto-reserva')
        } catch (e) {
            console.log(e)
            return res.status(404).render('404')
        }
    }
}
