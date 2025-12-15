const express = require('express');
const airportsRouter = express.Router();
const {addAirport, getAirports, getAirportById, getAirportByCode} = require("../db/airports");

airportsRouter.post("/", async (req, res) => {
    try {
        const {code, name, city, country} = req.body;
        
        const existingAirport = await getAirportByCode(code);
        if (existingAirport) {
            return res.status(400).json({
                message: "Аэропорт с таким кодом уже существует"
            });
        }

        const newAirport = await addAirport(code, name, city, country);
        res.status(201).json(newAirport);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при создании аэропорта"
        });
    }
});

airportsRouter.get("/", async (req, res) => {
    try {
        const airports = await getAirports();
        res.status(200).json(airports);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении аэропортов"
        });
    }
});

airportsRouter.get("/:id", async (req, res) => {
    try {
        const airport = await getAirportById(req.params.id);
        if (!airport) {
            return res.status(404).json({
                message: "Аэропорт не найден"
            });
        }
        res.status(200).json(airport);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении аэропорта"
        });
    }
});

module.exports = airportsRouter;