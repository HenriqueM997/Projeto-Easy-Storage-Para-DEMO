const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Configuração do banco (use variáveis de ambiente no deploy)
const pool = new Pool({
  host: process.env.DB_HOST || "easystorage-1.c9ie0wgqqtfv.us-east-2.rds.amazonaws.com",
  user: process.env.DB_USER || "henriquePostgres",
  password: process.env.DB_PASS || "pim5550101",
  database: process.env.DB_NAME || "easystoragedb",
    port: 5432,
  ssl: {
    rejectUnauthorized: false
  }
});
// Testar conexão
pool.connect()
  .then(() => {
    console.log("✅ Conectado ao banco PostgreSQL");
  })
  .catch((err) => {
    console.error("❌ Erro ao conectar ao banco:", err.message);
  });

// 🔹 Teste rápido de saúde
app.get('/ping', (req, res) => res.json({ ok: true }));

// 🔹 Listar itens
app.get('/api/item', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM item ORDER BY id_item DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar itens' });
  }
});

// 🔹 Adicionar item
app.post('/api/item', async (req, res) => {
  const { codigo, nome, descricao, condicao } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO item (codigo, nome, descricao, condicao) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [codigo, nome, descricao, condicao]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao adicionar item' });
  }
});

// 🔹 Editar item
app.put('/api/item/:id', async (req, res) => {
  const { id } = req.params;
  const { codigo, nome, descricao, condicao } = req.body;
  try {
    const result = await pool.query(
      `UPDATE item 
       SET codigo=$1, nome=$2, descricao=$3, condicao=$4 
       WHERE id_item=$5 RETURNING *`,
      [codigo, nome, descricao, condicao, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar item' });
  }
});

// 🔹 Remover item
app.delete('/api/item/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM item WHERE id_item=$1', [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao remover item' });
  }
});
// Iniciar servidor

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`🚀 Servidor rodando na porta ${port}`));


