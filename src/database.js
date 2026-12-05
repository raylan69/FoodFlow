
const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new Database(
  path.join(__dirname, '..', 'foodflow.db')
);

db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    perfil TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    produto_id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL,
    preco REAL NOT NULL,
    disponivel INTEGER NOT NULL DEFAULT 1,
    estoque INTEGER NOT NULL DEFAULT 0,
    unidade_id INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    pedido_id INTEGER PRIMARY KEY AUTOINCREMENT,
    unidade_id INTEGER NOT NULL,
    canal_pedido TEXT NOT NULL,
    status TEXT NOT NULL,
    total REAL NOT NULL,
    pagamento_status TEXT NOT NULL,
    pagamento_id INTEGER,
    forma_pagamento TEXT,
    usuario_id INTEGER NOT NULL,
    criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pedido_id INTEGER NOT NULL,
    produto_id INTEGER NOT NULL,
    quantidade INTEGER NOT NULL,
    preco_unitario REAL NOT NULL,
    subtotal REAL NOT NULL,
    FOREIGN KEY (pedido_id) REFERENCES orders(pedido_id),
    FOREIGN KEY (produto_id) REFERENCES products(produto_id)
  );
`);

// Cria usuário inicial, se necessário
const userCount = db.prepare(
  'SELECT COUNT(*) AS total FROM users'
).get().total;

if (userCount === 0) {
  const senhaHash = bcrypt.hashSync('123456', 10);

  db.prepare(`
    INSERT INTO users (id, email, password, perfil)
    VALUES (?, ?, ?, ?)
  `).run(1, 'cliente@foodflow.test', senhaHash, 'CLIENTE');
}

// Converte senhas antigas que ainda estejam em texto puro
const usuarios = db.prepare(
  'SELECT id, password FROM users'
).all();

const atualizarSenha = db.prepare(
  'UPDATE users SET password = ? WHERE id = ?'
);

for (const usuario of usuarios) {
  if (!usuario.password.startsWith('$2')) {
    const senhaHash = bcrypt.hashSync(usuario.password, 10);
    atualizarSenha.run(senhaHash, usuario.id);
  }
}

// Cadastro inicial dos produtos
const productCount = db.prepare(
  'SELECT COUNT(*) AS total FROM products'
).get().total;

if (productCount === 0) {
  const insertProduct = db.prepare(`
    INSERT INTO products
    (produto_id, nome, preco, disponivel, estoque, unidade_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertProduct.run(101, 'Combo FoodFlow', 39.90, 1, 10, 2);
  insertProduct.run(305, 'Batata', 15.00, 1, 20, 2);
}

console.log('Banco de dados FoodFlow conectado!');

module.exports = db;
