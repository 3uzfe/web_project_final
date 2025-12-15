const express = require('express');
const flightsRouter = express.Router();
const {addFlight, getFlights, getFlightById, getFlightsByAirline, updateAvailableSeats} = require("../db/flights");

flightsRouter.post("/", async (req, res) => {
    try {
        const {
            flightNumber, airlineId, departureAirportId, arrivalAirportId,
            departureDatetime, arrivalDatetime, durationMinutes,
            totalSeats, availableSeats, price
        } = req.body;

        const newFlight = await addFlight(
            flightNumber, airlineId, departureAirportId, arrivalAirportId,
            departureDatetime, arrivalDatetime, durationMinutes,
            totalSeats, availableSeats, price
        );
        res.status(201).json(newFlight);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при создании рейса"
        });
    }
});

flightsRouter.get("/", async (req, res) => {
    try {
        const flights = await getFlights();
        res.status(200).json(flights);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении рейсов"
        });
    }
});

flightsRouter.get("/:id", async (req, res) => {
    try {
        const flight = await getFlightById(req.params.id);
        if (!flight) {
            return res.status(404).json({
                message: "Рейс не найден"
            });
        }
        res.status(200).json(flight);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении рейса"
        });
    }
});

flightsRouter.get("/airline/:airlineId", async (req, res) => {
    try {
        const flights = await getFlightsByAirline(req.params.airlineId);
        res.status(200).json(flights);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении рейсов авиакомпании"
        });
    }
});

flightsRouter.patch("/:id/seats", async (req, res) => {
    try {
        const {availableSeats} = req.body;
        await updateAvailableSeats(req.params.id, availableSeats);
        res.status(200).json({ok: true});
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при обновлении количества мест"
        });
    }
});

module.exports = flightsRouter;