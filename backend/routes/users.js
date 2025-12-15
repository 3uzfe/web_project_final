const express = require('express');
const md5 = require('md5');
const usersRouter = express.Router();
const {addUser, getUsers, getUserById, getUserByEmail} = require("../db/users");

usersRouter.post("/", async (req, res) => {
    try {
        const {email, password, firstName, lastName, phone} = req.body;
        
        // Валидация
        if (!email || !password || !firstName || !lastName) {
            return res.status(400).json({
                message: "Все обязательные поля должны быть заполнены"
            });
        }

        const existingUser = await getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({
                message: "Пользователь с таким email уже существует"
            });
        }

        const newUser = await addUser(email, password, firstName, lastName, phone);
        res.status(201).json({
            id: newUser.id,
            email: newUser.email,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            phone: newUser.phone
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            message: "Ошибка при создании пользователя"
        });
    }
});

usersRouter.get("/", async (req, res) => {
    try {
        const users = await getUsers();
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении пользователей"
        });
    }
});

usersRouter.get("/:id", async (req, res) => {
    try {
        const user = await getUserById(req.params.id);
        if (!user) {
            return res.status(404).json({
                message: "Пользователь не найден"
            });
        }
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({
            message: "Ошибка при получении пользователя"
        });
    }
});

module.exports = usersRouter;