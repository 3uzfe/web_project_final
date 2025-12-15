// Заменяем nanoid на более простую генерацию токена
const {getDb} = require("./db");

const TABLE_NAME = "tokens";

// Простая функция генерации токена
const generateToken = () => {
  return Math.random().toString(36).substring(2) + 
         Date.now().toString(36) + 
         Math.random().toString(36).substring(2);
};

module.exports = {
    TABLE_NAME,
    getUserIdByToken: async (token) => {
        const result = await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE token = ?`, token);
        return result?.userId;
    },
    deleteByToken: async (token) => {
        await getDb().get(`DELETE FROM ${TABLE_NAME} WHERE token = ?`, token);
    },
    addToken: async (userId) => {
        const token = generateToken(); // Используем нашу функцию
        const tokenRow = await getDb().get(`SELECT * FROM ${TABLE_NAME} WHERE userId = ?`, userId)
        if (tokenRow) {
            await getDb().run(
                `UPDATE ${TABLE_NAME} SET token = ? WHERE userId = ?`,
                token, userId
            );
        } else {
            await getDb().run(
                `INSERT INTO ${TABLE_NAME} (token, userId) VALUES (?, ?)`,
                token, userId
            );
        }
        return token;
    },
};