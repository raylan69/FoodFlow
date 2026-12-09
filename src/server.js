
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

const app = express();
const db = require('./database');

app.use(express.json());

// DOCUMENTAÇÃO SWAGGER
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const JWT_SECRET = process.env.JWT_SECRET || 'foodflow-chave-temporaria-2026';

// VERIFICAÇÃO DO SERVIDOR
/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     summary: Verificar se o servidor está funcionando
 *     tags: [Sistema]
 *     responses:
 *       200:
 *         description: Servidor funcionando e banco conectado
 */
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', database: 'connected' });
});

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Realizar login do usuário
 *     tags:
 *       - Autenticação
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: cliente@foodflow.test
 *               password:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *       401:
 *         description: Credenciais inválidas
 *       422:
 *         description: Email ou senha não informados
 */
app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(422).json({
      error: 'VALIDACAO',
      message: 'Email e senha são obrigatórios'
    });
  }

  const user = db.prepare(
    'SELECT * FROM users WHERE email = ?'
  ).get(email);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({
      error: 'CREDENCIAIS_INVALIDAS'
    });
  }

  const token = jwt.sign(
    {
      perfil: user.perfil
    },
    JWT_SECRET,
    {
      subject: String(user.id),
      expiresIn: '1h'
    }
  );

  res.json({
    accessToken: token,
    tokenType: 'Bearer',
    expiresIn: 3600,
    user: {
      id: user.id,
      email: user.email,
      perfil: user.perfil
    }
  });
});

// AUTENTICAÇÃO JWT
function auth(req, res, next) {
  const header = req.headers.authorization || '';

  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'NAO_AUTENTICADO'
    });
  }

  const token = header.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = {
      id: Number(decoded.sub),
      perfil: decoded.perfil
    };

    next();
  } catch (error) {
    return res.status(401).json({
      error: 'TOKEN_INVALIDO_OU_EXPIRADO'
    });
  }
}

// AUTORIZAÇÃO POR PERFIL
function authorize(...perfisPermitidos) {
  return (req, res, next) => {
    if (!perfisPermitidos.includes(req.user.perfil)) {
      return res.status(403).json({
        error: 'ACESSO_NEGADO'
      });
    }

    next();
  };
}

/**
 * @swagger
 * /api/v1/unidades/2/cardapio:
 *   get:
 *     summary: Consultar cardápio da unidade 2
 *     tags: [Cardápio]
 *     responses:
 *       200:
 *         description: Cardápio retornado com sucesso
 */
app.get('/api/v1/unidades/2/cardapio', (req, res) => {
  const items = db.prepare(`
    SELECT
      produto_id AS produtoId,
      nome,
      preco,
      disponivel
    FROM products
    WHERE unidade_id = 2
  `).all();

  res.json({ unidadeId: 2, items });
});

/**
 * @swagger
 * /api/v1/pedidos:
 *   post:
 *     summary: Criar um novo pedido
 *     tags: [Pedidos]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               unidadeId:
 *                 type: integer
 *                 example: 2
 *               canalPedido:
 *                 type: string
 *                 enum: [APP, TOTEM, BALCAO, PICKUP, WEB]
 *                 example: WEB
 *               itens:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     produtoId:
 *                       type: integer
 *                       example: 101
 *                     quantidade:
 *                       type: integer
 *                       example: 1
 *               formaPagamento:
 *                 type: string
 *                 example: MOCK
 *     responses:
 *       201:
 *         description: Pedido criado com sucesso
 *       401:
 *         description: Usuário não autenticado
 *       404:
 *         description: Produto não encontrado
 *       402:
 *         description: Pagamento recusado. Pedido não criado e estoque não alterado.
 *       409:
 *         description: Estoque insuficiente
 *       422:
 *         description: Dados inválidos
 */
app.post('/api/v1/pedidos', auth, (req, res) => {
  const {
    unidadeId,
    canalPedido,
    itens,
    formaPagamento
  } = req.body || {};

  if (!unidadeId) {
    return res.status(422).json({
      error: 'VALIDACAO',
      message: 'unidadeId obrigatório'
    });
  }

  if (!canalPedido) {
    return res.status(422).json({
      error: 'VALIDACAO',
      message: 'canalPedido obrigatório'
    });
  }

  if (!['APP', 'TOTEM', 'BALCAO', 'PICKUP', 'WEB'].includes(canalPedido)) {
    return res.status(422).json({
      error: 'CANAL_INVALIDO'
    });
  }

  if (!Array.isArray(itens) || itens.length === 0) {
    return res.status(422).json({
      error: 'ITENS_INVALIDOS'
    });
  }

  const getProduct = db.prepare(`
    SELECT * FROM products
    WHERE produto_id = ? AND unidade_id = ?
  `);

  const calculated = [];

  for (const item of itens) {
    if (!Number.isInteger(item.quantidade) || item.quantidade <= 0) {
      return res.status(422).json({
        error: 'QUANTIDADE_INVALIDA'
      });
    }

    const prod = getProduct.get(item.produtoId, unidadeId);

    if (!prod) {
      return res.status(404).json({
        error: 'PRODUTO_NAO_ENCONTRADO'
      });
    }

    if (!prod.disponivel) {
      return res.status(409).json({
        error: 'PRODUTO_INDISPONIVEL'
      });
    }

    if (prod.estoque < item.quantidade) {
      return res.status(409).json({
        error: 'ESTOQUE_INSUFICIENTE'
      });
    }

    calculated.push({
      produtoId: prod.produto_id,
      quantidade: item.quantidade,
      precoUnitario: prod.preco,
      subtotal: Math.round(
        prod.preco * item.quantidade * 100
      ) / 100
    });
  }

  const total = Math.round(
    calculated.reduce(
      (sum, item) => sum + item.subtotal,
      0
    ) * 100
  ) / 100;

    const pagamentoRecusado = formaPagamento === 'RECUSADO';

  if (pagamentoRecusado) {
    return res.status(402).json({
      error: 'PAGAMENTO_RECUSADO',
      message: 'Pagamento não aprovado. O pedido não foi criado e o estoque não foi alterado.'
    });
  }

  const createOrder = db.transaction(() => {
    const insertOrder = db.prepare(`
      INSERT INTO orders
      (unidade_id, canal_pedido, status, total,
       pagamento_status, pagamento_id, forma_pagamento, usuario_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertOrder.run(
      unidadeId,
      canalPedido,
      'CONFIRMADO',
      total,
      'APROVADO',
      7000,
      formaPagamento || 'MOCK',
      req.user.id
    );

    const pedidoId = Number(result.lastInsertRowid);

    const insertItem = db.prepare(`
      INSERT INTO order_items
      (pedido_id, produto_id, quantidade, preco_unitario, subtotal)
      VALUES (?, ?, ?, ?, ?)
    `);

    const updateStock = db.prepare(`
      UPDATE products
      SET estoque = estoque - ?
      WHERE produto_id = ? AND estoque >= ?
    `);

    for (const item of calculated) {
      const update = updateStock.run(
        item.quantidade,
        item.produtoId,
        item.quantidade
      );

      if (update.changes !== 1) {
        throw new Error('ESTOQUE_INSUFICIENTE');
      }

      insertItem.run(
        pedidoId,
        item.produtoId,
        item.quantidade,
        item.precoUnitario,
        item.subtotal
      );
    }

    return pedidoId;
  });

  try {
    const pedidoId = createOrder();

    res.status(201).json(getOrder(pedidoId));
  } catch (error) {
    if (error.message === 'ESTOQUE_INSUFICIENTE') {
      return res.status(409).json({
        error: 'ESTOQUE_INSUFICIENTE'
      });
    }

    console.error(error);

    res.status(500).json({
      error: 'ERRO_INTERNO'
    });
  }
});

// CONSULTAR UM PEDIDO
function getOrder(id) {
  const order = db.prepare(`
    SELECT
      pedido_id AS pedidoId,
      unidade_id AS unidadeId,
      canal_pedido AS canalPedido,
      status,
      total,
      pagamento_status AS pagamentoStatus,
      pagamento_id AS pagamentoId,
      forma_pagamento AS formaPagamento
    FROM orders
    WHERE pedido_id = ?
  `).get(id);

  if (!order) return null;

  order.pagamento = {
    status: order.pagamentoStatus,
    pagamentoId: order.pagamentoId
  };

  delete order.pagamentoStatus;
  delete order.pagamentoId;

  order.itens = db.prepare(`
    SELECT
      produto_id AS produtoId,
      quantidade,
      preco_unitario AS precoUnitario,
      subtotal
    FROM order_items
    WHERE pedido_id = ?
  `).all(id);

  return order;
}

/**
 * @swagger
 * /api/v1/pedidos:
 *   get:
 *     summary: Listar todos os pedidos
 *     tags: [Pedidos]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de pedidos retornada com sucesso
 *       401:
 *         description: Usuário não autenticado
 */


app.get('/api/v1/pedidos', auth, (req, res) => {
  const orders = db.prepare(`
    SELECT pedido_id FROM orders ORDER BY pedido_id
  `).all();

  res.json({
    items: orders.map(order => getOrder(order.pedido_id))
  });
});

/**
 * @swagger
 * /api/v1/pedidos/{id}:
 *   get:
 *     summary: Consultar pedido pelo ID
 *     tags: [Pedidos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Número do pedido
 *     responses:
 *       200:
 *         description: Pedido encontrado
 *       401:
 *         description: Usuário não autenticado
 *       404:
 *         description: Pedido não encontrado
 */
app.get('/api/v1/pedidos/:id', auth, (req, res) => {
  const order = getOrder(Number(req.params.id));

  if (!order) {
    return res.status(404).json({
      error: 'PEDIDO_NAO_ENCONTRADO'
    });
  }

  res.json(order);
});

/**
 * @swagger
 * /api/v1/pedidos/{id}/status:
 *   patch:
 *     summary: Atualizar status de um pedido
 *     tags: [Pedidos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Número do pedido
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [EM_PREPARO, PRONTO, ENTREGUE, CANCELADO]
 *                 example: EM_PREPARO
 *     responses:
 *       200:
 *         description: Status atualizado com sucesso
 *       401:
 *         description: Usuário não autenticado
 *       403:
 *         description: Acesso permitido somente para ADMIN
 *       404:
 *         description: Pedido não encontrado
 *       422:
 *         description: Status inválido
 */
app.patch(
  '/api/v1/pedidos/:id/status',
  auth,
  authorize('ADMIN'),
  (req, res) => {
    const allowed = [
      'EM_PREPARO',
      'PRONTO',
      'ENTREGUE',
      'CANCELADO'
    ];

    if (!req.body || !allowed.includes(req.body.status)) {
      return res.status(422).json({
        error: 'STATUS_INVALIDO'
      });
    }

    const result = db.prepare(`
      UPDATE orders
      SET status = ?
      WHERE pedido_id = ?
    `).run(req.body.status, Number(req.params.id));

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'PEDIDO_NAO_ENCONTRADO'
      });
    }

    res.json(getOrder(Number(req.params.id)));
  }
);

// INICIAR SERVIDOR
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`FoodFlow MVP rodando em http://localhost:${port}`);
});
