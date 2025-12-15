const {getDb} = require("./db");

const TABLE_NAME = "Flights";

module.exports = {
    TABLE_NAME,
    addFlight: async (flightNumber, airlineId, departureAirportId, arrivalAirportId, departureDatetime, arrivalDatetime, durationMinutes, totalSeats, availableSeats, price) => {
        const newFlight = {
            flightNumber,
            airlineId,
            departureAirportId,
            arrivalAirportId,
            departureDatetime,
            arrivalDatetime,
            durationMinutes,
            totalSeats,
            availableSeats,
            price
        };
        const result = await getDb().run(
            `INSERT INTO ${TABLE_NAME} (flight_number, airline_id, departure_airport_id, arrival_airport_id, departure_datetime, arrival_datetime, duration_minutes, total_seats, available_seats, price) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            newFlight.flightNumber, newFlight.airlineId, newFlight.departureAirportId, newFlight.arrivalAirportId, newFlight.departureDatetime, newFlight.arrivalDatetime, newFlight.durationMinutes, newFlight.totalSeats, newFlight.availableSeats, newFlight.price
        );
        newFlight.id = result.lastID;
        return newFlight;
    },
    getFlights: async () => await getDb().all(`SELECT * FROM ${TABLE_NAME}`),
    getFlightById: async (id) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE id = ?`, id),
    getFlightsByAirline: async (airlineId) => await getDb().all(`SELECT * FROM ${TABLE_NAME} WHERE airline_id = ?`, airlineId),
    updateAvailableSeats: async (id, availableSeats) => {
        await getDb().run(`UPDATE ${TABLE_NAME} SET available_seats = ? WHERE id = ?`, availableSeats, id);
    }
};