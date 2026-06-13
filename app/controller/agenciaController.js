import jwt from "jsonwebtoken";
import { SECRET } from "../public/utils/jwt.js";
import { agenciaModel } from "../model/agenciaModel.js";
import { validateAgencia } from "../public/validation/agenciaValidation.js";
import { agenciaErrors } from "../public/utils/formErrors.js";

export class agenciaController {
    static async index(req, res) {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 5;
        const search = req.query.search || "";
        let result
        if (search) {
            result = await agenciaModel.searchPagination({ query: search, page, limit });
        } else {
            result = await agenciaModel.getAll({ page, limit });
        }
        for (const agencia of result.data) {
            const token = jwt.sign({ id: agencia.agencia_id }, SECRET, { expiresIn: "1h" });
            agencia.token = token;
        }

        res.render('agencia/index', {
            agencias: result.data,
            currentPage: result.page,
            totalPages: result.pages, search
        })
    }

    static async new(req, res) {
        res.render('agencia/new', { form: {}, error: null })
    }

    static async create(req, res) {
        const form = { ...req.body }
        const result = validateAgencia(req.body)
        if (result.error) {
            return res.status(400).render('agencia/new', { form, error: agenciaErrors.validation() })
        }

        const newAgencia = await agenciaModel.create({ input: result.data })
        if (!newAgencia) {
            return res.status(400).render('agencia/new', { form, error: agenciaErrors.unknown() })
        }

        return res.redirect('/agencia');
    }

    static async edit(req, res) {
        try {
            const { token } = req.params;
            const decoded = jwt.verify(token, SECRET);
            const id = decoded.id;
            const agencia = await agenciaModel.findById({ input: id });
            if (!agencia) {
                return res.status(404).render('404', { title: 'No encontrado', message: 'La agencia no existe.', backUrl: '/agencia' })
            }
            agencia.token = token;
            res.render('agencia/edit', { agencia, error: null })
        } catch (e) {
            return res.status(400).render('404', { title: 'Enlace expirado', message: agenciaErrors.token_expired().message, backUrl: '/agencia' })
        }
    }

    static async update(req, res) {
        try {
            const { token } = req.params;
            const decoded = jwt.verify(token, SECRET);
            const id = decoded.id;
            const form = { ...req.body }
            const result = validateAgencia(form)
            if (result.error) {
                return res.status(400).render('agencia/edit', {
                    agencia: { ...form, token },
                    error: agenciaErrors.validation()
                })
            }
            const updated = await agenciaModel.update({ input: result.data, id })
            if (!updated) {
                return res.status(400).render('agencia/edit', {
                    agencia: { ...form, token },
                    error: agenciaErrors.unknown()
                })
            }
            return res.redirect('/agencia');
        } catch (e) {
            return res.status(400).render('404', { title: 'Enlace expirado', message: agenciaErrors.token_expired().message, backUrl: '/agencia' })
        }
    }

    static async delete(req, res) {
        try {
            const { token } = req.params
            const decoded = jwt.verify(token, SECRET)
            const id = decoded.id
            const agencia = await agenciaModel.findById({ input: id })
            if (!agencia) return res.status(404).render('404')
            const deleted = await agenciaModel.delete(id)
            if (!deleted) return res.status(404).render('404')
            return res.redirect('/agencia')
        } catch (e) {
            return res.status(404).render('404')
        }
    }
}
