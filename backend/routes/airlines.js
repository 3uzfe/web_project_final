const express = require('express');
const airlinesRouter = express.Router();
const {addAirline, getAirlines, getAirlineById, getAirlineByCode} = require("../db/airlines");

airlinesRouter.post("/", async (req, res) => {
    try {
        const {code, name} = req.body;
        
        const existingAirline = await getAirlineByCode(code);
        if (existingAirline) {
            return res.status(400).json({
                message: "Авиакомпания с таким кодом уже существует"
            });
        }

        const newAirline = await addAirline(code, name);
        res.status(201).json(newAirline);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при создании авиакомпании"
        });
    }
});

airlinesRouter.get("/", async (req, res) => {
    try {
        const airlines = await getAirlines();
        res.status(200).json(airlines);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении авиакомпаний"
        });
    }
});

airlinesRouter.get("/:id", async (req, res) => {
    try {
        const airline = await getAirlineById(req.params.id);
        if (!airline) {
            return res.status(404).json({
                message: "Авиакомпания не найдена"
            });
        }
        res.status(200).json(airline);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении авиакомпании"
        });
    }
});

module.exports = airlinesRouter;