const express = require('express');
const jwd = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const router = express.Router();

const users = []; // This would be replaced with a database in a real application

// Register router
router.post('/register', async (req, res) => {
    const {username, password} = req.body;

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // store the new user
    users.push({username, password: hashedPassword});
    res.status(201).send({message: 'User registered successfully'});


    // Find the user
    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(400).send({message: 'Invalid credentials'});
    }

    // Check the password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(400).json({message: 'Invalid credentials'});
    }

    // Create a JWTz
    const token = jwd.sign({username: user.username}, 'secretKey', {expiresIn: '1h'});
    res.json({token});
});

// Protected router
router.get('/profile', (req, res) => {
    const token = req.headers.authorization;
    if (!token) {
        return res.status(401).json({message: 'No token provided'});
    }

    try {
        const decoded = jwd.verify(token, 'secretKey');
        res.json({message: `Protected route`, user: decoded});
    } catch (err) {
        res.status(401).json({message: 'Invalid token'});
    }
});