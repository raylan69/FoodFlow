FOODFLOW - MVP DEMONSTRATIVO PARA TESTE

IMPORTANTE: Esta versão é um protótipo de demonstração com armazenamento em memória.
Os dados se perdem ao reiniciar o servidor. O login/token e pagamento são simulados.
Não é uma API de produção e não utiliza banco PostgreSQL.

1) Instale Node.js (versão LTS) e Postman.
2) Extraia esta pasta.
3) Abra a pasta no VS Code.
4) Abra Terminal > New Terminal.
5) Execute: npm install
6) Execute: npm start
7) Deixe o terminal aberto; deve aparecer "FoodFlow MVP rodando..."
8) No Postman, importe postman/FoodFlow.postman_collection.json.
9) Execute requests na ordem: Health, Login, Cardápio, Pedido aprovado, Consultar pedidos, Atualizar status.
   Depois execute os testes negativos.

Credenciais de demonstração:
email: cliente@foodflow.test
senha: 123456

URL base: http://localhost:3000/api/v1

Para testar login:
POST /auth/login
Body raw JSON:
{"email":"cliente@foodflow.test","password":"123456"}

Após o login, copie o accessToken e use Bearer Token nas requests protegidas.

Este código é somente um protótipo didático. A documentação do trabalho deve distinguir
esta simulação de uma implementação completa com banco de dados, segurança real,
regras avançadas, LGPD e pagamento real.
