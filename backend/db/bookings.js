const {getDb} = require("./db");

const TABLE_NAME = "Bookings";

// Простая функция генерации reference
const generateReference = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 10; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

module.exports = {
    TABLE_NAME,
    addBooking: async (userId, flightId, passengersCount, totalPrice, status = 'confirmed') => {
        const newBooking = {
            userId,
            flightId,
            bookingReference: generateReference(),
            passengersCount,
            totalPrice,
            status
        };
        const result = await getDb().run(
            `INSERT INTO ${TABLE_NAME} (user_id, flight_id, booking_reference, passengers_count, total_price, status) VALUES (?, ?, ?, ?, ?, ?)`,
            newBooking.userId, newBooking.flightId, newBooking.bookingReference, newBooking.passengersCount, newBooking.totalPrice, newBooking.status
        );
        newBooking.id = result.lastID;
        return newBooking;
    },
    getBookings: async () => await getDb().all(`SELECT * FROM ${TABLE_NAME}`),
    getBookingById: async (id) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE id = ?`, id),
    getBookingByReference: async (reference) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE booking_reference = ?`, reference),
    getBookingsByUser: async (userId) => await getDb().all(`SELECT * FROM ${TABLE_NAME} WHERE user_id = ?`, userId),
    updateBookingStatus: async (id, status) => {
        await getDb().run(`UPDATE ${TABLE_NAME} SET status = ? WHERE id = ?`, status, id);
    }
};