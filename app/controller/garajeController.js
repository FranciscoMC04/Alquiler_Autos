import { GarajeModel } from '../model/GarajeModel.js'
import { validateGaraje } from '../public/validation/garajeValidation.js';
import jwt from "jsonwebtoken";
import { SECRET } from "../public/utils/jwt.js";
import { garajeErrors } from "../public/utils/formErrors.js";

export class garajeController {
    static async index(req, res) {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 5;
        const search = req.query.search || "";
        let result
        if (search) {
            result = await GarajeModel.searchPagination({ query: search, page, limit });
        } else {
            result = await GarajeModel.getAll({ page, limit });
        }
        for (const garaje of result.data) {
            const token = jwt.sign({ id: garaje.garaje_id }, SECRET, { expiresIn: "1h" });
            garaje.token = token;
        }
        res.render('garaje/index', {
            garajes: result.data,
            currentPage: result.page,
            totalPages: result.pages, search
        });
    }

    static async new(req, res) {
        res.render('garaje/new', { form: {}, error: null })
    }

    static async create(req, res) {
        const form = { ...req.body }
        const result = validateGaraje(req.body)
        if (result.error) {
            return res.status(400).render('garaje/new', { form, error: garajeErrors.validation() })
        }
        const newGaraje = await GarajeModel.create({ input: result.data })
        if (!newGaraje) {
            return res.status(400).render('garaje/new', { form, error: garajeErrors.unknown() })
        }

        return res.redirect('/garaje')
    }

    static async edit(req, res) {
        try {
            const { token } = req.params;
            const decoded = jwt.verify(token, SECRET);
            const id = decoded.id;
            const garaje = await GarajeModel.finbById(id)
            if (!garaje) return res.status(404).render('404');

            garaje.token = token
            res.render('garaje/edit', { garaje, error: null })
        } catch (e) {
            return res.status(400).render('404', { title: 'Enlace expirado', message: garajeErrors.token_expired().message, backUrl: '/garaje' })
        }
    }

    static async update(req, res) {
        try {
            const { token } = req.params;
            const decoded = jwt.verify(token, SECRET);
            const id = decoded.id;
            const form = { ...req.body }
            const garaje = await GarajeModel.finbById(id)
            if (!garaje) return res.status(404).render('404')
            const result = validateGaraje(form)
            if (result.error) {
                return res.status(400).render('garaje/edit', {
                    garaje: { ...form, token },
                    error: garajeErrors.validation()
                })
            }
            const updated = await GarajeModel.update({ input: result.data, id })
            if (!updated) {
                return res.status(400).render('garaje/edit', {
                    garaje: { ...form, token },
                    error: garajeErrors.unknown()
                })
            }
            return res.redirect('/garaje');
        } catch (error) {
            return res.status(400).render('404', { title: 'Enlace expirado', message: garajeErrors.token_expired().message, backUrl: '/garaje' })
        }
    }

    static async delete(req, res) {
        try {
            const { token } = req.params;
            const decoded = jwt.verify(token, SECRET);
            const id = decoded.id;
            const garaje = await GarajeModel.finbById(id)
            if (!garaje) return res.status(404).render('404')
            const deleteGaraje = await GarajeModel.delete(id)
            if (!deleteGaraje) return res.status(404).render('404')
            return res.redirect('/garaje');
        } catch (e) {
            return res.status(404).render('404')
        }
    }
}
