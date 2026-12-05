
# Diagrama de Arquitetura – FoodFlow

## Organização da arquitetura

O FoodFlow utiliza Node.js e Express para disponibilizar uma API REST. A aplicação é organizada conceitualmente em três camadas:

- **API:** recebe as requisições HTTP, valida os dados e retorna respostas JSON.
- **Aplicação:** executa as regras de negócio, como login, criação de pedidos e controle de estoque.
- **Infraestrutura:** realiza o acesso ao banco de dados SQLite e utiliza bibliotecas externas para autenticação e documentação.

## Diagrama

```mermaid
flowchart TD
    Cliente[Cliente / Postman / Swagger]
    API[Camada API - Express]
    Aplicacao[Camada de Aplicação - Regras de Negócio]
    Infra[Camada de Infraestrutura]
    Banco[(Banco de Dados SQLite)]
    JWT[JWT e BcryptJS]

    Cliente --> API
    API --> Aplicacao
    Aplicacao --> Infra
    Infra --> Banco
    Aplicacao --> JWT
```

## Fluxo de funcionamento

1. O cliente envia uma requisição HTTP.
2. A API recebe e valida a requisição.
3. A aplicação executa as regras de negócio.
4. A infraestrutura consulta ou altera os dados no SQLite.
5. A API retorna o resultado em JSON.

## Observação

As camadas são uma representação conceitual da organização do sistema. O MVP atual concentra parte dessas responsabilidades no arquivo `src/server.js`, não possuindo módulos independentes para todas as camadas.
