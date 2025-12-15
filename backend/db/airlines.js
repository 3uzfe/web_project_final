const {getDb} = require("./db");

const TABLE_NAME = "Airlines";

module.exports = {
    TABLE_NAME,
    addAirline: async (code, name) => {
        const newAirline = {
            code,
            name
        };
        const result = await getDb().run(
            `INSERT INTO ${TABLE_NAME} (code, name) VALUES (?, ?)`,
            newAirline.code, newAirline.name
        );
        newAirline.id = result.lastID;
        return newAirline;
    },
    getAirlines: async () => await getDb().all(`SELECT * FROM ${TABLE_NAME}`),
    getAirlineByCode: async (code) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE code = ?`, code),
    getAirlineById: async (id) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE id = ?`, id),
};