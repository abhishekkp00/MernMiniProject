const express = require('express');
const app = express();
const path = require('path');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'))); // Serve static files from 'public' directory


app.set('view engine', 'ejs'); //backend template engine

app.get('/', (req, res) => {
    res.render('index'); // Render the index.ejs file
});

app.get('/profile/:username', (req, res) => {  //:makes it dynamic
    res.send(`Welcome to ${req.params.username}'s profile page!`); //for dynamic routing    
});

app.get('/profile/:username/:age', (req, res) => {
    res.send(`Welcome to ${req.params.username}'s profile page! You are ${req.params.age} years old.`); //for dynamic routing    
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
