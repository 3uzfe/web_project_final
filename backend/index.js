const express = require('express');
const cors = require('cors');
const cookies = require("cookie-parser");
const authRouter = require("./routes/auth");
const usersRouter = require("./routes/users");
const airportsRouter = require("./routes/airports");
const airlinesRouter = require("./routes/airlines");
const flightsRouter = require("./routes/flights");
const bookingsRouter = require("./routes/bookings");
const passengersRouter = require("./routes/passengers");
const {initDb} = require("./db/db");

const app = express();

app.use(express.json());
app.use(cookies());

app.use(
    cors({
        credentials: true,
        origin: 'http://localhost:3000'
    })
);

app.get("/", (req, res) => {
    res.status(200).json({ok: true});
});

// Auth routes
app.use("/auth", authRouter);

// User management routes
app.use("/users", usersRouter);

// Flight booking system routes
app.use("/airports", airportsRouter);
app.use("/airlines", airlinesRouter);
app.use("/flights", flightsRouter);
app.use("/bookings", bookingsRouter);
app.use("/passengers", passengersRouter);

const port = process.env.PORT || 3001;
(async () => {
    await initDb();
    app.listen(port, () => {
        console.log(`Server started on port ${port}!`);
    });
})();