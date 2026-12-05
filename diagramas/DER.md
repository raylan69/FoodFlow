
# Diagrama Entidade-Relacionamento (DER) – FoodFlow

## Entidades e relacionamentos

O banco de dados do FoodFlow utiliza as seguintes entidades:

- **users:** armazena os usuários do sistema.
- **products:** armazena os produtos e seus estoques.
- **orders:** armazena os pedidos realizados.
- **order_items:** armazena os itens que pertencem a cada pedido.

## Diagrama

```mermaid
erDiagram
    USERS ||--o{ ORDERS : realiza
    ORDERS ||--|{ ORDER_ITEMS : possui
    PRODUCTS ||--o{ ORDER_ITEMS : compoe

    USERS {
        int id PK
        string email
        string password
        string perfil
    }

    PRODUCTS {
        int produto_id PK
        string nome
        decimal preco
        int estoque
    }

    ORDERS {
        int id PK
        int user_id FK
        int unidade_id
        string canal_pedido
        string status
        decimal total
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int produto_id FK
        int quantidade
        decimal preco_unitario
    }
```

## Descrição dos relacionamentos

- Um usuário pode realizar vários pedidos.
- Um pedido possui um ou vários itens.
- Um produto pode aparecer em vários itens de pedidos.
- Cada item de pedido pertence a um pedido e referencia um produto.

## Observação

O diagrama representa a estrutura lógica das entidades utilizadas pelo MVP FoodFlow. Os campos devem ser conferidos com a estrutura real do banco SQLite.
