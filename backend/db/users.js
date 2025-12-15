const {getDb} = require("./db");
const md5 = require('md5');

const TABLE_NAME = "Users";

module.exports = {
    TABLE_NAME,
    addUser: async (email, password, firstName, lastName, phone) => {
        const newUser = {
            email,
            password: md5(password),
            firstName,
            lastName,
            phone
        };
        const result = await getDb().run(
            `INSERT INTO ${TABLE_NAME} (email, password_hash, first_name, last_name, phone) VALUES (?, ?, ?, ?, ?)`,
            newUser.email, newUser.password, newUser.firstName, newUser.lastName, newUser.phone
        );
        newUser.id = result.lastID;
        return newUser;
    },
    getUsers: async () => await getDb().all(`SELECT * FROM ${TABLE_NAME}`),
    getUserByEmail: async (email) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE email = ?`, email),
    getUserById: async (id) => await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE id = ?`, id),
};