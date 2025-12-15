const express = require('express');
const bookingsRouter = express.Router();
const {addBooking, getBookings, getBookingById, getBookingByReference, getBookingsByUser, updateBookingStatus} = require("../db/bookings");

bookingsRouter.post("/", async (req, res) => {
    try {
        const {userId, flightId, passengersCount, totalPrice, status} = req.body;

        const newBooking = await addBooking(userId, flightId, passengersCount, totalPrice, status);
        res.status(201).json(newBooking);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при создании бронирования"
        });
    }
});

bookingsRouter.get("/", async (req, res) => {
    try {
        const bookings = await getBookings();
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении бронирований"
        });
    }
});

bookingsRouter.get("/:id", async (req, res) => {
    try {
        const booking = await getBookingById(req.params.id);
        if (!booking) {
            return res.status(404).json({
                message: "Бронирование не найдено"
            });
        }
        res.status(200).json(booking);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении бронирования"
        });
    }
});

bookingsRouter.get("/reference/:reference", async (req, res) => {
    try {
        const booking = await getBookingByReference(req.params.reference);
        if (!booking) {
            return res.status(404).json({
                message: "Бронирование не найдено"
            });
        }
        res.status(200).json(booking);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении бронирования"
        });
    }
});

bookingsRouter.get("/user/:userId", async (req, res) => {
    try {
        const bookings = await getBookingsByUser(req.params.userId);
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении бронирований пользователя"
        });
    }
});

bookingsRouter.patch("/:id/status", async (req, res) => {
    try {
        const {status} = req.body;
        await updateBookingStatus(req.params.id, status);
        res.status(200).json({ok: true});
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при обновлении статуса бронирования"
        });
    }
});

module.exports = bookingsRouter;