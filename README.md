# FoodFlow – Sistema de Gestão de Pedidos

## 1. Descrição

O FoodFlow é um projeto acadêmico de Back-End desenvolvido como um MVP (Produto Mínimo Viável) para gerenciamento de pedidos de uma rede de restaurantes.

O sistema permite autenticação de usuários, consulta de cardápio, criação e consulta de pedidos, controle de estoque e atualização de status com autorização por perfil.

## 2. Tecnologias utilizadas

- Node.js – versão utilizada nos testes: 26.14.0
- npm – versão utilizada nos testes: 11.21.3
- Express – ^4.21.2
- SQLite
- Better-SQLite3 – ^13.2.0
- JSON Web Token – ^9.0.3
- BcryptJS – ^3.0.3
- Swagger / OpenAPI
- Postman

As demais dependências e versões estão especificadas no arquivo `package.json`.

## 3. Requisitos para instalação

- Node.js instalado.
- npm instalado.
- Git para clonar o repositório (ou baixar os arquivos pelo GitHub).

## 4. Instalação

Clone o repositório:

```bash
git clone https://github.com/raylan69/FoodFlow.git
```

Entre na pasta:

```bash
cd FoodFlow
```

Instale as dependências:

```bash
npm install
```

## 5. Configuração do ambiente

O projeto disponibiliza o arquivo `.env.example` como modelo das variáveis utilizadas.

Configure as variáveis no ambiente antes de iniciar a aplicação.

Exemplo no Windows PowerShell:

```powershell
$env:JWT_SECRET="defina_uma_chave_segura"
$env:PORT="3000"
```

Não compartilhe chaves secretas reais no GitHub.

## 6. Banco de dados

O projeto utiliza SQLite com a biblioteca Better-SQLite3.

Na inicialização da aplicação, o arquivo `foodflow.db` é aberto ou criado na pasta principal do projeto. A estrutura das tabelas é criada automaticamente, e os dados iniciais de usuário e produtos são cadastrados quando necessário.

Não é necessário executar migrations manualmente nesta versão do MVP.

## 7. Execução da API

Para iniciar o servidor:

```bash
npm start
```

A API estará disponível em:

http://localhost:3000

Para verificar o funcionamento:

http://localhost:3000/api/v1/health

## 8. Documentação Swagger

A documentação dos endpoints pode ser acessada em:

http://localhost:3000/api-docs

## 9. Principais funcionalidades

- Autenticação de usuário com JWT.
- Senhas armazenadas com hash.
- Consulta de cardápio.
- Criação de pedidos.
- Consulta de pedidos individuais e listagem.
- Controle de estoque.
- Validação de dados.
- Controle de acesso por perfil na atualização de status.
- Persistência de dados em SQLite.

## 10. Testes

Os testes da API foram realizados utilizando o Postman.

A coleção está disponível no repositório em:

`postman/FoodFlow.postman_collection.json`

Para executar:

1. Abra o Postman.
2. Importe o arquivo JSON da coleção.
3. Inicie a API localmente.
4. Execute as requisições da coleção.

A URL-base utilizada nos testes é:

`http://localhost:3000/api/v1`

## 11. Estrutura do projeto

- `src/` – código-fonte da aplicação.
- `diagramas/` – diagramas do projeto, incluindo o DER.
- `evidencias/` – evidências do desenvolvimento e dos testes.
- `postman/` – coleção de testes da API.
- `package.json` – dependências e comandos do projeto.
- `.env.example` – modelo de variáveis de ambiente.

## 12. Limitações do MVP

Este projeto representa uma versão acadêmica demonstrativa. Algumas funcionalidades previstas para uma solução completa ainda podem exigir evolução, como auditoria abrangente, campanhas promocionais, programa de fidelidade, integração real com serviços de pagamento e gerenciamento completo de múltiplas unidades.

## 13. Repositório

GitHub: https://github.com/raylan69/FoodFlow
