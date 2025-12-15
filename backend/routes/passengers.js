const express = require('express');
const passengersRouter = express.Router();
const {addPassenger, getPassengers, getPassengerById, getPassengersByBooking, getPassengerByPassport} = require("../db/passengers");

passengersRouter.post("/", async (req, res) => {
    try {
        const {bookingId, firstName, lastName, dateOfBirth, passportNumber} = req.body;

        const newPassenger = await addPassenger(bookingId, firstName, lastName, dateOfBirth, passportNumber);
        res.status(201).json(newPassenger);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при добавлении пассажира"
        });
    }
});

passengersRouter.get("/", async (req, res) => {
    try {
        const passengers = await getPassengers();
        res.status(200).json(passengers);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении пассажиров"
        });
    }
});

passengersRouter.get("/:id", async (req, res) => {
    try {
        const passenger = await getPassengerById(req.params.id);
        if (!passenger) {
            return res.status(404).json({
                message: "Пассажир не найден"
            });
        }
        res.status(200).json(passenger);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении пассажира"
        });
    }
});

passengersRouter.get("/booking/:bookingId", async (req, res) => {
    try {
        const passengers = await getPassengersByBooking(req.params.bookingId);
        res.status(200).json(passengers);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении пассажиров бронирования"
        });
    }
});

passengersRouter.get("/passport/:passportNumber", async (req, res) => {
    try {
        const passenger = await getPassengerByPassport(req.params.passportNumber);
        if (!passenger) {
            return res.status(404).json({
                message: "Пассажир с таким номером паспорта не найден"
            });
        }
        res.status(200).json(passenger);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при поиске пассажира"
        });
    }
});

module.exports = passengersRouter;