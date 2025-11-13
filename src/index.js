console.log("🚀 Iniciando servidor...");

const express = require('express');
const mysql = require('mysql2');
const app = express();
const port = 3000;

console.log("🔧 Carregando módulos e configurando banco...");


const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',        
  password: 'root',    
  database: 'carrosdb' 
});

db.connect((err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err);
    return;
  }
  console.log('Conectado ao banco de dados MySQL!');
});


app.use(express.json());


app.get('/carros', (req, res) => {
  db.query('SELECT * FROM carros', (err, results) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(200).json(results);
    }
  });
});


app.post('/carros', (req, res) => {
  const { nomeModelo } = req.body;

  if (!nomeModelo) {
    return res.status(400).json({ error: 'O campo nomeModelo é obrigatório.' });
  }

  const query = 'INSERT INTO carros (nomeModelo) VALUES (?)';
  db.query(query, [nomeModelo], (err, results) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({
        id: results.insertId,
        nomeModelo: nomeModelo
      });
    }
  });
});

// Rota PUT - Atualizar um carro
app.put('/carros/:id', (req, res) => {
  const { id } = req.params;
  const { nomeModelo } = req.body;

  if (!nomeModelo) {
    return res.status(400).json({ error: 'O campo nomeModelo é obrigatório.' });
  }

  const query = 'UPDATE carros SET nomeModelo = ? WHERE id = ?';
  db.query(query, [nomeModelo, id], (err, results) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else if (results.affectedRows === 0) {
      res.status(404).json({ error: 'Carro não encontrado.' });
    } else {
      res.status(200).json({
        id: id,
        nomeModelo: nomeModelo
      });
    }
  });
});


app.delete('/carros/:id', (req, res) => {
  const { id } = req.params;

  const query = 'DELETE FROM carros WHERE id = ?';
  db.query(query, [id], (err, results) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else if (results.affectedRows === 0) {
      res.status(404).json({ error: 'Carro não encontrado.' });
    } else {
      res.status(204).send(); 
    }
  });
});


app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
});
