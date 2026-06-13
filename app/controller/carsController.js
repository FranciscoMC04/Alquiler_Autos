import { CarsModel } from "../model/CarsModel.js";
import { validateCars } from "../public/validation/carValidation.js";
import jwt from "jsonwebtoken";
import { SECRET } from "../public/utils/jwt.js";
import { carErrors, systemError } from "../public/utils/formErrors.js";

export class carsController {
    static async index(req, res) {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 5;
        const search = req.query.search || "";

        let result;

        if (search) {
            result = await CarsModel.search({ query: search, page, limit });
        } else {
            result = await CarsModel.getAll({ page, limit });
        }
        for (const car of result.data) {
            const [nombreGaraje] = await CarsModel.getGarajeID({ input: car.garaje_id });
            car.garaje_id = nombreGaraje.garaje_id;

            const token = jwt.sign({ placa: car.placa }, SECRET, { expiresIn: "1h" });
            car.token = token;
        }

        res.render('cars/index', {
            cars: result.data,
            currentPage: result.page,
            totalPages: result.pages, search
        });
    }

    static async new(req, res) {
        const garajes = await CarsModel.getGarajes()
        res.render('cars/new', { garajes, form: {}, error: null })
    }

    static async create(req, res) {
        const form = { ...req.body }
        form.garaje_id = form.garaje_id || ''
        req.body.garaje_id = Number(req.body.garaje_id);

        const result = validateCars(req.body)
        if (result.error) {
            const garajes = await CarsModel.getGarajes()
            return res.status(400).render('cars/new', { garajes, form, error: carErrors.validation() })
        }

        const cars = await CarsModel.create({ input: result.data })
        if (!cars) {
            const garajes = await CarsModel.getGarajes()
            return res.status(400).render('cars/new', { garajes, form, error: carErrors.placa_duplicate() })
        }

        return res.redirect('/cars');
    }

    static async edit(req, res) {
        try {
            const { token } = req.params;
            const decoded = jwt.verify(token, SECRET);
            const placa = decoded.placa;

            const cars = await CarsModel.findByPlaca({ input: placa });
            if (!cars) {
                return res.status(404).render('404', { title: 'No encontrado', message: carErrors.not_found().message, backUrl: '/cars' })
            }

            const garajes = await CarsModel.getGarajes()
            cars.token = token;

            res.render("cars/edit", { cars, garajes, error: null });
        } catch (err) {
            return res.status(400).render('404', { title: 'Enlace expirado', message: carErrors.token_expired().message, backUrl: '/cars' })
        }
    }

    static async update(req, res) {
        try {
            const { token } = req.params;
            const decoded = jwt.verify(token, SECRET);
            const placa = decoded.placa;
            const form = { ...req.body }

            const car = await CarsModel.findByPlaca({ input: placa });
            if (!car) {
                return res.status(404).render('404', { title: 'No encontrado', message: carErrors.not_found().message, backUrl: '/cars' })
            }

            const garajes = await CarsModel.getGarajes()
            req.body.garaje_id = Number(req.body.garaje_id);
            const result = validateCars(req.body)
            if (result.error) {
                return res.status(400).render('cars/edit', {
                    cars: { ...form, garaje_id: form.garaje_id, token },
                    garajes,
                    error: carErrors.validation()
                })
            }
            const cars = await CarsModel.update({ input: result.data, id: placa })
            if (!cars) {
                return res.status(400).render('cars/edit', {
                    cars: { ...form, garaje_id: form.garaje_id, token },
                    garajes,
                    error: carErrors.placa_duplicate()
                })
            }

            return res.redirect('/cars');
        } catch (err) {
            return res.status(400).render('404', { title: 'Enlace expirado', message: carErrors.token_expired().message, backUrl: '/cars' })
        }
    }

    static async delete(req, res) {
        const { token } = req.params;
        const decoded = jwt.verify(token, SECRET);
        const placa = decoded.placa;

        const car = await CarsModel.findByPlaca({ input: placa });
        if (!car) {
            return res.status(404).render('404', { title: 'No encontrado', message: carErrors.not_found().message, backUrl: '/cars' })
        }
        const cars = await CarsModel.delete(placa)
        if (!cars) return res.status(404).render('404')

        return res.redirect('/cars');
    }
}
