# FoodFlow – Sistema de Gestão de Pedidos

## 1. Descrição
O FoodFlow é um sistema de gerenciamento de pedidos desenvolvido como projeto acadêmico de Back-End. Seu objetivo é organizar pedidos, consultar cardápios e controlar o estoque de produtos de uma unidade de restaurante.

## 2. Tecnologias utilizadas
- Node.js
- Express
- SQLite
- Better-SQLite3
- JWT (JSON Web Token)
- BcryptJS
- Swagger / OpenAPI
- Postman

## 3. Requisitos
- Node.js instalado.
- npm instalado.

## 4. Instalação
Clone o repositório e entre na pasta do projeto:

```bash
git clone https://github.com/raylan69/FoodFlow.git
cd FoodFlow
```

Instale as dependências:

```bash
npm install
```

## 5. Execução
Inicie o servidor:

```bash
npm start
```

O sistema estará disponível em:

http://localhost:3000

## 6. Documentação da API
A documentação Swagger pode ser acessada em:

http://localhost:3000/api-docs

## 7. Principais funcionalidades
- Login com autenticação JWT.
- Senhas armazenadas com hash.
- Consulta de cardápio.
- Criação e consulta de pedidos.
- Controle de estoque.
- Atualização de status de pedidos com autorização por perfil.
- Persistência de dados em SQLite.

## 8. Testes
A coleção do Postman está disponível em:

`postman/FoodFlow.postman_collection.json`

Importe esse arquivo no Postman para executar as requisições.

## 9. Observação
Este projeto é um MVP acadêmico. Algumas funcionalidades previstas no escopo completo ainda não estão implementadas, como fidelidade, campanhas promocionais e auditoria completa.
