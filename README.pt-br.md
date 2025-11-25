# Cronos ⏱️

> **[Read in English](README.md) | [Ler em Português](README.pt-BR.md)**

Cronos é um sistema completo de gerenciamento de projetos e controle de horas, projetado para ajudar freelancers e pequenos negócios a organizar seu trabalho de forma eficiente.

## ✨ Funcionalidades

### ✅ Implementado
- **🔐 Autenticação JWT**: Login seguro com autenticação baseada em tokens
- **👤 Gestão de Usuários**: CRUD completo para usuários
- **📁 Gestão de Projetos**: Crie e organize múltiplos projetos
- **✅ Controle de Tarefas**: Gestão detalhada com prioridade, status e prazos
- **⏱️ Controle de Horas**: Timer integrado (Iniciar/Parar) para registro preciso
- **🔒 Segurança de Senhas**: Hash Bcrypt com regras de validação (mín 6 chars, maiúscula, minúscula, número)
- **📊 Validação de Dados**: Schemas Zod para validação de requisições
- **📚 Documentação da API**: Documentação interativa Redoc em `/docs`
- **🌱 Dados de Teste**: Seeds pré-configurados para setup rápido

### 🗺️ Roadmap
- [ ] **Frontend**: Dashboard em React/Next.js
- [ ] **OAuth Integration**: Login com Google
- [ ] **Relatórios**: Analytics e exportação de horas trabalhadas
- [ ] **Assistente IA**: Organização de tarefas e insights de produtividade
- [ ] **Multi-idioma**: Suporte i18n

## 🛠️ Stack Tecnológica

- **Runtime**: Node.js (v18+)
- **Linguagem**: TypeScript
- **Framework**: Express.js
- **Banco de Dados**: PostgreSQL
- **ORM**: Prisma
- **Autenticação**: JWT + Bcrypt
- **Validação**: Zod
- **Documentação**: Swagger/Redoc
- **Testes**: Vitest + Supertest
- **DevOps**: Docker & Docker Compose

## 📦 Início Rápido

### Pré-requisitos
- Node.js 18+
- Docker & Docker Compose (recomendado)
- Git

### Instalação

1. **Clone o repositório**
   ```bash
   git clone https://github.com/yourusername/cronos.git
   cd cronos/backend
   ```

2. **Configure o ambiente**
   ```bash
   cp .env.example .env
   # Edite o .env com suas credenciais (JWT_SECRET, DATABASE_URL)
   ```

3. **Inicie com Docker (Recomendado)**
   ```bash
   docker-compose up -d
   npm install
   npx prisma migrate dev
   npm run db:seed  # Opcional: Carrega dados de teste
   npm run dev
   ```

4. **Ou rode localmente**
   ```bash
   npm install
   npx prisma migrate dev
   npm run db:seed  # Opcional
   npm run dev
   ```

A API estará disponível em `http://localhost:3000`

## 🧪 Testando a API

### Opção 1: Documentação Redoc
Visite `http://localhost:3000/docs` para documentação interativa.

### Opção 2: Insomnia/Postman
Importe a coleção de `backend/debug/insomnia_cronos_v1.json`

### Opção 3: cURL
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@cronos.com", "password": "test123"}'

# Use o token retornado nas próximas requisições
curl http://localhost:3000/api/projects \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

**Credenciais de Teste** (dos dados seed):
- Email: `test@cronos.com`
- Senha: `test123`

## 📖 Endpoints da API

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| POST | `/api/auth/login` | Login e obter token JWT | ❌ |
| GET | `/api/users` | Listar usuários | ✅ |
| POST | `/api/users` | Criar novo usuário | ❌ |
| GET | `/api/projects` | Listar projetos do usuário | ✅ |
| POST | `/api/projects` | Criar novo projeto | ✅ |
| GET | `/api/tasks` | Listar tarefas do usuário | ✅ |
| POST | `/api/tasks` | Criar nova tarefa | ✅ |
| POST | `/api/tasks/:id/start` | Iniciar timer da tarefa | ✅ |
| POST | `/api/tasks/:id/stop` | Parar timer da tarefa | ✅ |

Para documentação completa, visite `/docs`.

## 🧩 Estrutura do Projeto

```
cronos/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuração de ambiente e Swagger
│   │   ├── controllers/    # Handlers de requisições
│   │   ├── services/       # Lógica de negócio
│   │   ├── routes/         # Rotas da API
│   │   ├── middlewares/    # Auth, validação, tratamento de erros
│   │   ├── schemas/        # Schemas de validação Zod
│   │   └── utils/          # Utilitários
│   ├── prisma/
│   │   ├── schema.prisma   # Schema do banco de dados
│   │   └── seed.ts         # Dados de teste
│   ├── tests/              # Testes Vitest
│   └── debug/              # Arquivos de teste (gitignored)
└── frontend/               # Em breve...
```

## 🧪 Desenvolvimento

```bash
# Rodar testes
npm test

# Testes em modo watch
npm run test:watch

# Gerar cobertura de testes
npm run test:coverage

# Popular banco de dados
npm run db:seed

# Resetar banco de dados
npx prisma migrate reset
```

## 🗄️ Gerenciamento do Banco de Dados

### Prisma Studio (Interface Visual do Banco)
Acesse uma interface visual para ver e editar seu banco de dados:
```bash
npx prisma studio
```
Abre em `http://localhost:5555` - Perfeito para inspecionar dados!

### Comandos Comuns do Prisma

```bash
# Gerar Prisma Client (após mudanças no schema)
npx prisma generate

# Criar uma nova migration
npx prisma migrate dev --name nome_da_sua_migration

# Aplicar migrations em produção
npx prisma migrate deploy

# Resetar banco de dados (⚠️ deleta todos os dados)
npx prisma migrate reset

# Sincronizar schema sem criar migrations (apenas dev)
npx prisma db push

# Popular o banco com dados de teste
npm run db:seed

# Ver status das migrations
npx prisma migrate status
```

### Acesso ao Banco via CLI
```bash
# PostgreSQL CLI (se usando Docker)
docker exec -it cronos-db psql -U postgres -d cronos

# Ou conecte diretamente
psql postgresql://postgres:postgres@localhost:5432/cronos
```

## 🌱 Dados de Teste (Seeds)

O script de seed cria:
- 1 usuário de teste (`test@cronos.com` / `test123`)
- 2 projetos exemplo (Website Redesign, Mobile App Launch)
- 5 tarefas com diversos status

## 🤝 Contribuindo

Contribuições são bem-vindas! Este é um projeto open-source pensado para pequenos negócios e freelancers.

1. Fork o projeto
2. Crie sua feature branch (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto é open source e está disponível sob a [Licença MIT](LICENSE).

## 👨‍💻 Autor

Feito com ❤️ para freelancers e pequenos negócios.

---

**Nota**: Esta é uma solução self-hosted. Clone, instale e rode na sua própria infraestrutura. Não requer chaves de API externas para funcionalidade básica.
