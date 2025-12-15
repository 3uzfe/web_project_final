const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

let db;

const initDb = async () => {
    // open the database
    if (!db) {
        db = await open({
            filename: 'database.db', // имя и путь к БД
            driver: sqlite3.Database
        })
    }

    await db.exec(`
        CREATE TABLE IF NOT EXISTS tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            userId INTEGER NOT NULL,
            token TEXT NOT NULL
        )`);

    //нужные таблицы начинаются здесь 

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            phone TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );`);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Airports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            city TEXT NOT NULL,
            country TEXT NOT NULL
    );`);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Airlines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL
    );`);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Flights (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            flight_number TEXT NOT NULL,
            airline_id INTEGER NOT NULL,
            departure_airport_id INTEGER NOT NULL,
            arrival_airport_id INTEGER NOT NULL,
            departure_datetime DATETIME NOT NULL,
            arrival_datetime DATETIME NOT NULL,
            duration_minutes INTEGER NOT NULL,
            total_seats INTEGER NOT NULL,
            available_seats INTEGER NOT NULL,
            price DECIMAL(10,2) NOT NULL,
            FOREIGN KEY (airline_id) REFERENCES Airlines(id),
            FOREIGN KEY (departure_airport_id) REFERENCES Airports(id),
            FOREIGN KEY (arrival_airport_id) REFERENCES Airports(id)
    );`);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            flight_id INTEGER NOT NULL,
            booking_reference TEXT UNIQUE NOT NULL,
            passengers_count INTEGER NOT NULL DEFAULT 1,
            total_price DECIMAL(10,2) NOT NULL,
            status TEXT DEFAULT 'confirmed',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES Users(id),
            FOREIGN KEY (flight_id) REFERENCES Flights(id)
    );`);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Passengers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_id INTEGER NOT NULL,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            date_of_birth DATE NOT NULL,
            passport_number TEXT NOT NULL,
            FOREIGN KEY (booking_id) REFERENCES Bookings(id) ON DELETE CASCADE
    );`);

    await db.exec(`
        INSERT INTO Users (email, password_hash, first_name, last_name, phone) VALUES
        ('ivan.petrov@mail.ru', '482c811da5d5b4bc6d497ffa98491e38', 'Иван', 'Петров', '+79161234567'),
        ('anna.sidorova@gmail.com', '482c811da5d5b4bc6d497ffa98491e38', 'Анна', 'Сидорова', '+79167654321'),
        ('sergey.kozlov@yandex.ru', '482c811da5d5b4bc6d497ffa98491e38', 'Сергей', 'Козлов', '+79031234567'),
        ('marina.ivanova@mail.ru', '482c811da5d5b4bc6d497ffa98491e38', 'Марина', 'Иванова', '+79165554433'),
        ('alexey.smirnov@gmail.com', '482c811da5d5b4bc6d497ffa98491e38', 'Алексей', 'Смирнов', '+79098765432')
        on conflict do nothing
    `);

    await db.exec(`
        INSERT INTO Airports (code, name, city, country) VALUES
        ('SVO', 'Шереметьево', 'Москва', 'Россия'),
        ('DME', 'Домодедово', 'Москва', 'Россия'),
        ('LED', 'Пулково', 'Санкт-Петербург', 'Россия'),
        ('AER', 'Сочи', 'Сочи', 'Россия'),
        ('KRR', 'Пашковский', 'Краснодар', 'Россия'),
        ('OVB', 'Толмачёво', 'Новосибирск', 'Россия'),
        ('SIP', 'Симферополь', 'Симферополь', 'Россия'),
        ('IST', 'Стамбул', 'Стамбул', 'Турция'),
        ('DXB', 'Дубай', 'Дубай', 'ОАЭ'),
        ('CDG', 'Шарль-де-Голль', 'Париж', 'Франция')
        on conflict do nothing
    `);

    await db.exec(`
        INSERT INTO Airlines (code, name) VALUES
        ('SU', 'Аэрофлот'),
        ('S7', 'S7 Airlines'),
        ('U6', 'Уральские авиалинии'),
        ('TK', 'Turkish Airlines'),
        ('EK', 'Emirates'),
        ('AF', 'Air France'),
        ('FV', 'Россия'),
        ('DP', 'Победа')
        on conflict do nothing
    `);

    await db.exec(`
        INSERT INTO Flights (flight_number, airline_id, departure_airport_id, arrival_airport_id, departure_datetime, arrival_datetime, duration_minutes, total_seats, available_seats, price) VALUES
        ('SU 1440', 1, 1, 3, '2024-12-20 08:00:00', '2024-12-20 09:30:00', 90, 180, 45, 4500.00),
        ('S7 2501', 2, 2, 4, '2024-12-21 12:15:00', '2024-12-21 15:00:00', 165, 189, 23, 7200.00),
        ('U6 321', 3, 3, 5, '2024-12-22 14:30:00', '2024-12-22 17:45:00', 195, 215, 67, 5800.00),
        ('TK 418', 4, 1, 8, '2024-12-23 10:45:00', '2024-12-23 14:20:00', 215, 300, 12, 24500.00),
        ('SU 1125', 1, 4, 1, '2024-12-24 18:20:00', '2024-12-24 21:05:00', 165, 180, 89, 6800.00),
        ('EK 132', 5, 1, 9, '2024-12-25 23:10:00', '2024-12-26 06:45:00', 455, 354, 5, 38500.00),
        ('AF 1254', 6, 1, 10, '2024-12-26 07:30:00', '2024-12-26 10:15:00', 165, 280, 34, 31200.00),
        ('FV 6015', 7, 2, 7, '2024-12-27 09:45:00', '2024-12-27 12:30:00', 165, 210, 56, 8900.00),
        ('DP 441', 8, 3, 6, '2024-12-28 16:20:00', '2024-12-28 22:10:00', 350, 189, 12, 12500.00),
        ('SU 102', 1, 1, 10, '2024-12-29 13:00:00', '2024-12-29 15:50:00', 170, 180, 78, 29800.00)
        on conflict do nothing
    `);

    await db.exec(`
        INSERT INTO Bookings (user_id, flight_id, booking_reference, passengers_count, total_price, status) VALUES
        (1, 1, 'ABC12345XY', 2, 9000.00, 'confirmed'),
        (2, 3, 'DEF67890ZW', 1, 5800.00, 'confirmed'),
        (3, 5, 'GHI11223AB', 3, 20400.00, 'confirmed'),
        (1, 7, 'JKL44556CD', 2, 62400.00, 'pending'),
        (4, 2, 'MNO77889EF', 1, 7200.00, 'confirmed'),
        (5, 4, 'PQR00112GH', 4, 98000.00, 'cancelled'),
        (2, 6, 'STU33445IJ', 2, 77000.00, 'confirmed'),
        (3, 8, 'VWW66778KL', 1, 8900.00, 'confirmed'),
        (4, 9, 'XYY99001MN', 2, 25000.00, 'pending'),
        (5, 10, 'ZAA22334OP', 1, 29800.00, 'confirmed')
        on conflict do nothing
    `);

    await db.exec(`
        INSERT INTO Passengers (booking_id, first_name, last_name, date_of_birth, passport_number) VALUES
        (1, 'Иван', 'Петров', '1985-03-15', '4512 123456'),
        (1, 'Мария', 'Петрова', '1988-07-22', '4512 123457'),
        (2, 'Анна', 'Сидорова', '1992-11-05', '4513 654321'),
        (3, 'Сергей', 'Козлов', '1978-01-30', '4514 112233'),
        (3, 'Ольга', 'Козлова', '1980-09-14', '4514 112234'),
        (3, 'Дмитрий', 'Козлов', '2010-12-08', '4514 112235'),
        (4, 'Иван', 'Петров', '1985-03-15', '4512 123456'),
        (4, 'Елена', 'Иванова', '1995-04-18', '4515 445566'),
        (5, 'Марина', 'Иванова', '1987-06-25', '4515 778899'),
        (6, 'Алексей', 'Смирнов', '1975-08-12', '4516 998877'),
        (6, 'Татьяна', 'Смирнова', '1978-02-28', '4516 998878'),
        (6, 'Артем', 'Смирнов', '2008-05-17', '4516 998879'),
        (6, 'София', 'Смирнова', '2012-10-03', '4516 998880'),
        (7, 'Анна', 'Сидорова', '1992-11-05', '4513 654321'),
        (7, 'Павел', 'Сидоров', '1990-03-20', '4513 654322'),
        (8, 'Сергей', 'Козлов', '1978-01-30', '4514 112233'),
        (9, 'Марина', 'Иванова', '1987-06-25', '4515 778899'),
        (9, 'Кирилл', 'Иванов', '2015-07-11', '4515 778900'),
        (10, 'Алексей', 'Смирнов', '1975-08-12', '4516 998877')
        on conflict do nothing
    `);
};

const getDb = () => db;

module.exports = {
    initDb,
    getDb
}