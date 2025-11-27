const express = require('express');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*' })); // allow all origins; replace '*' with your frontend URL in production
app.use(bodyParser.json());

const dataDir = path.join(__dirname, 'data');
const dataPath = path.join(dataDir, 'developers.json');

// Ensure data folder exists
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

// GET /developers → list of developers
app.get('/developers', (req, res) => {
  if (!fs.existsSync(dataPath)) return res.json([]);
  fs.readFile(dataPath, 'utf-8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error reading data' });
    try {
      const developers = JSON.parse(data || '[]');
      res.json(developers);
    } catch {
      res.status(500).json({ message: 'Error parsing data' });
    }
  });
});

// POST /developers → save developer details
app.post('/developers', (req, res) => {
  const { name, role, techStack, experience } = req.body;
  if (!name || !role || !techStack || !experience)
    return res.status(400).json({ message: 'All fields are required' });

  const saveDeveloper = (developers) => {
    developers.push({ name, role, techStack, experience });
    fs.writeFile(dataPath, JSON.stringify(developers, null, 2), (err) => {
      if (err) return res.status(500).json({ message: 'Error saving data' });
      res.status(201).json({ message: 'Developer added successfully' });
    });
  };

  if (!fs.existsSync(dataPath)) saveDeveloper([]);
  else {
    fs.readFile(dataPath, 'utf-8', (err, data) => {
      if (err) return res.status(500).json({ message: 'Error reading data' });
      let developers = [];
      try {
        developers = JSON.parse(data || '[]');
      } catch {
        return res.status(500).json({ message: 'Error parsing data' });
      }
      saveDeveloper(developers);
    });
  }
});

app.get('/', (req, res) => res.send('Developer Directory API running!'));

app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
