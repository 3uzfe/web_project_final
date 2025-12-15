const express = require('express');
const md5 = require('md5');
const authRouter = express.Router();
const {getUserByEmail} = require("../db/users");
const {addToken, getUserIdByToken, deleteByToken} = require("../db/tokens");

const COOKIE_NAME = "token";

authRouter.post("/", async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({
                message: "Email и пароль обязательны"
            });
        }

        const user = await getUserByEmail(email);

        if (!user) {
            return res.status(404).json({
                message: "Пользователь не найден"
            });
        }

        // Проверяем пароль (в базе хранится MD5 хэш)
        const passwordHash = md5(password);
        if (user.password_hash !== passwordHash) {
            return res.status(400).json({
                message: "Неверный пароль"
            });
        }

        const token = await addToken(user.id);
        
        res.cookie(COOKIE_NAME, token, {
            maxAge: 24 * 60 * 60 * 1000,
            httpOnly: true,
            sameSite: 'lax',
            secure: false // Для локальной разработки
        });

        res.status(200).json({
            ok: true,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name
            }
        });
    } catch (error) {
        console.error('Auth error:', error);
        res.status(500).json({
            message: "Ошибка сервера при авторизации"
        });
    }
});

authRouter.delete("/", async (req, res) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(400).json({ message: "Токен не найден" });
        }

        const userId = await getUserIdByToken(token);
        if (!userId) {
            return res.status(401).json({
                message: "Пользователь не авторизован"
            });
        }

        await deleteByToken(token);
        res.clearCookie(COOKIE_NAME);

        res.status(200).json({ok: true});
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            message: "Ошибка сервера при выходе"
        });
    }
});

module.exports = authRouter;