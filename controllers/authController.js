const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const db = require('../config/db');

// Show Register Page
exports.showRegister = (req, res) => {
    res.render('register', {
        csrfToken: req.csrfToken()
    });
};

// Show Login Page
exports.showLogin = (req, res) => {
    res.render('login', {
        csrfToken: req.csrfToken()
    });
};

// Register User
exports.registerUser = async (req, res) => {
const errors = validationResult(req);

if (!errors.isEmpty()) {
    return res.status(400).send(errors.array()[0].msg);
}   const { name, email, password } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';

        db.query(sql, [name, email, hashedPassword], (err) => {
            if (err) {
                console.log(err);
                return res.send('Registration Failed');
            }

            res.redirect('/login');
        });

    } catch (error) {
        console.log(error);
        res.send('Something went wrong');
    }
};

// Login User
exports.loginUser = (req, res) => {
const errors = validationResult(req);

if (!errors.isEmpty()) {
    return res.status(400).send(errors.array()[0].msg);
}    const { email, password } = req.body;

    const sql = 'SELECT * FROM users WHERE email = ?';

    db.query(sql, [email], async (err, results) => {

        if (err) {
            console.log(err);
            return res.send('Database Error');
        }

        if (results.length === 0) {
            return res.send('User not found');
        }

        const user = results[0];

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.send('Invalid Password');
        }

        req.session.user = user;

        res.redirect('/dashboard');
    });
};

// Dashboard
exports.dashboard = (req, res) => {

    if (!req.session.user) {
        return res.redirect('/login');
    }

    res.render('dashboard', {
        user: req.session.user
    });
};

// Logout
exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
};
