
# Diagrama de Classes – FoodFlow

## Classes principais

- **Usuario:** representa os usuários e seus perfis de acesso.
- **Produto:** representa os produtos disponíveis no cardápio e seu estoque.
- **Pedido:** representa um pedido realizado por um usuário.
- **ItemPedido:** representa os produtos e quantidades incluídos em um pedido.
- **Autenticacao:** representa as operações de login e validação de token.

## Diagrama

```mermaid
classDiagram
    class Usuario {
        +int id
        +string email
        +string password
        +string perfil
        +realizarLogin()
    }

    class Produto {
        +int produtoId
        +string nome
        +decimal preco
        +int estoque
        +consultarDisponibilidade()
    }

    class Pedido {
        +int id
        +int unidadeId
        +string canalPedido
        +string status
        +decimal total
        +criarPedido()
        +atualizarStatus()
    }

    class ItemPedido {
        +int id
        +int quantidade
        +decimal precoUnitario
        +calcularSubtotal()
    }

    class Autenticacao {
        +validarCredenciais()
        +gerarToken()
        +validarToken()
    }

    Usuario "1" --> "0..*" Pedido : realiza
    Pedido "1" --> "1..*" ItemPedido : possui
    Produto "1" --> "0..*" ItemPedido : compoe
    Autenticacao ..> Usuario : autentica
```

## Descrição

O usuário pode realizar vários pedidos. Cada pedido possui itens, e cada item referencia um produto. A autenticação é responsável pela validação das credenciais e dos tokens de acesso.

## Observação

O diagrama representa o modelo conceitual das classes do FoodFlow. A implementação atual utiliza funções e consultas SQL, não classes independentes para todas essas entidades.
```

Depois aperte **Ctrl + S**.

Quando terminar, me diga **“salvo”**.