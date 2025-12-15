const {getDb} = require("./db");

const TABLE_NAME = "Airports";

module.exports = {
    TABLE_NAME,
    addAirport: async (code, name, city, country) => {
        const newAirport = {
            code,
            name,
            city,
            country
        };
        const result = await getDb().run(
            `INSERT INTO ${TABLE_NAME} (code, name, city, country) VALUES (?, ?, ?, ?)`,
            newAirport.code, newAirport.name, newAirport.city, newAirport.country
        );
        newAirport.id = result.lastID;
        return newAirport;
    },
    getAirports: async () => await getDb().all(`SELECT * FROM ${TABLE_NAME}`),
    getAirportByCode: async (code) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE code = ?`, code),
    getAirportById: async (id) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE id = ?`, id),
};