const express = require('express');
const app = express();
const path = require('path');
const fs = require('fs');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'))); // Serve static files from 'public' directory


app.set('view engine', 'ejs'); //backend template engine

app.get('/', (req, res) => {
    fs.readdir(`./files`, (err, files) => {
        if (err) {
            console.error(err);
            return res.render('index', { files: [] });
        }
        console.log(files);
        res.render('index', { files: files }); // Render the index.ejs file with the list of files
    });
});

// Create a new task
app.post('/create', (req, res) => {
    const { title, description } = req.body;
    
    // Validate input
    if (!title || !description) {
        return res.status(400).send('Title and description are required');
    }
    
    // Create a safe filename from the title
    const filename = title.split(' ').join('_') + '.txt';
    
    // Write the task to a file
    fs.writeFile(`./files/${filename}`, description, (err) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error creating task');
        }
        res.redirect('/');
    });
});

// Read a specific task (API endpoint)
app.get('/file/:filename', (req, res) => {
    fs.readFile(`./files/${req.params.filename}`, 'utf-8', (err, data) => {
        if (err) {
            console.error(err);
            return res.status(404).json({ error: 'Task not found' });
        }
        res.json({ 
            filename: req.params.filename, 
            title: req.params.filename.replace('.txt', '').split('_').join(' '),
            content: data 
        });
    });
});

// Update a task
app.post('/update/:filename', (req, res) => {
    const { title, description } = req.body;
    const oldFilename = req.params.filename;
    
    if (!title || !description) {
        return res.status(400).json({ error: 'Title and description are required' });
    }
    
    const newFilename = title.split(' ').join('_') + '.txt';
    
    // Write new content
    fs.writeFile(`./files/${newFilename}`, description, (err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error updating task' });
        }
        
        // If filename changed, delete old file
        if (oldFilename !== newFilename) {
            fs.unlink(`./files/${oldFilename}`, (err) => {
                if (err) console.error('Error deleting old file:', err);
            });
        }
        
        res.json({ success: true, filename: newFilename });
    });
});

// Delete a task
app.post('/delete/:filename', (req, res) => {
    fs.unlink(`./files/${req.params.filename}`, (err) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error deleting task');
        }
        res.redirect('/');
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
