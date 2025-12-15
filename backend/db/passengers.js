const {getDb} = require("./db");

const TABLE_NAME = "Passengers";

module.exports = {
    TABLE_NAME,
    addPassenger: async (bookingId, firstName, lastName, dateOfBirth, passportNumber) => {
        const newPassenger = {
            bookingId,
            firstName,
            lastName,
            dateOfBirth,
            passportNumber
        };
        const result = await getDb().run(
            `INSERT INTO ${TABLE_NAME} (booking_id, first_name, last_name, date_of_birth, passport_number) VALUES (?, ?, ?, ?, ?)`,
            newPassenger.bookingId, newPassenger.firstName, newPassenger.lastName, newPassenger.dateOfBirth, newPassenger.passportNumber
        );
        newPassenger.id = result.lastID;
        return newPassenger;
    },
    getPassengers: async () => await getDb().all(`SELECT * FROM ${TABLE_NAME}`),
    getPassengerById: async (id) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE id = ?`, id),
    getPassengersByBooking: async (bookingId) => await getDb().all(`SELECT * FROM ${TABLE_NAME} WHERE booking_id = ?`, bookingId),
    getPassengerByPassport: async (passportNumber) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE passport_number = ?`, passportNumber),
};