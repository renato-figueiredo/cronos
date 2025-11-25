# 📚 Documentação da API

A documentação da API está disponível via **Redoc**.

## Acesso

Acesse: **http://localhost:3000/docs** (ou apenas http://localhost:3000/)

- Visualização limpa e organizada
- Acesso livre (não precisa de login)
- Apenas leitura (não executa requisições)

## Como Testar a API

Como removemos o Swagger UI (interativo), para testar a API você deve usar ferramentas externas como **Postman**, **Insomnia** ou **Curl**.

### Fluxo de Autenticação

1.  **Login:**
    *   Endpoint: `POST /api/auth/login`
    *   Body:
        ```json
        {
          "email": "test@cronos.com",
          "password": "test123"
        }
        ```
2.  **Token:**
    *   Copie o `token` retornado na resposta.
3.  **Requisições Protegidas:**
    *   Adicione o header `Authorization` em todas as requisições para `/api/projects` e `/api/tasks`.
    *   Valor: `Bearer SEU_TOKEN_AQUI`

## Usuário de Teste

```
Email: test@cronos.com
Password: test123
```
