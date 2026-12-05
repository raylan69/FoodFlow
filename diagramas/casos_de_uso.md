
# Diagrama de Casos de Uso – FoodFlow

## Atores
- Cliente: realiza login, consulta cardápio e cria pedidos.
- Administrador: consulta pedidos e atualiza o status dos pedidos.

## Casos de uso
- Realizar login.
- Consultar cardápio da unidade.
- Criar pedido.
- Consultar pedidos.
- Consultar pedido por ID.
- Atualizar status do pedido (administrador).

## Diagrama

```mermaid
flowchart LR
    Cliente([Cliente])
    Admin([Administrador])

    subgraph FoodFlow
        Login[Realizar login]
        Cardapio[Consultar cardápio]
        Criar[Criar pedido]
        Consultar[Consultar pedidos]
        Detalhe[Consultar pedido por ID]
        Status[Atualizar status do pedido]
    end

    Cliente --> Login
    Cliente --> Cardapio
    Cliente --> Criar
    Cliente --> Consultar
    Cliente --> Detalhe

    Admin --> Login
    Admin --> Consultar
    Admin --> Detalhe
    Admin --> Status
```

## Observação
O diagrama representa as funcionalidades atualmente implementadas no MVP do FoodFlow.
