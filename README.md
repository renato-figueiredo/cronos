# Cronos ⏱️

> **[Read in English](README.md) | [Ler em Português](README.pt-BR.md)**

Cronos is a comprehensive project management and time tracking system designed to help freelancers and small businesses organize their work efficiently.

## ✨ Features

### ✅ Implemented
- **🔐 JWT Authentication**: Secure login with token-based authentication
- **👤 User Management**: Complete CRUD operations for users
- **📁 Project Management**: Create and organize multiple projects
- **✅ Task Tracking**: Detailed task management with priority, status, and due dates
- **⏱️ Time Tracking**: Built-in timer (Start/Stop) for precise work logging
- **🔒 Password Security**: Bcrypt hashing with validation rules (min 6 chars, uppercase, lowercase, number)
- **📊 Data Validation**: Zod schemas for request validation
- **📚 API Documentation**: Interactive Redoc documentation at `/docs`
- **🌱 Database Seeding**: Pre-configured test data for quick setup

### 🗺️ Roadmap
- [ ] **Frontend**: React/Next.js dashboard
- [ ] **OAuth Integration**: Google Sign-In
- [ ] **Reports**: Time tracking analytics and exports
- [ ] **AI Assistant**: Task organization and productivity insights
- [ ] **Multi-language**: i18n support

## 🛠️ Tech Stack

- **Runtime**: Node.js (v18+)
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT + Bcrypt
- **Validation**: Zod
- **Documentation**: Swagger/Redoc
- **Testing**: Vitest + Supertest
- **DevOps**: Docker & Docker Compose

## 📦 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose (recommended)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/cronos.git
   cd cronos/backend
   ```

2. **Setup environment**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials (JWT_SECRET, DATABASE_URL)
   ```

3. **Start with Docker (Recommended)**
   ```bash
   docker-compose up -d
   npm install
   npx prisma migrate dev
   npm run db:seed  # Optional: Load test data
   npm run dev
   ```

4. **Or run locally**
   ```bash
   npm install
   npx prisma migrate dev
   npm run db:seed  # Optional
   npm run dev
   ```

The API will be available at `http://localhost:3000`

## 🧪 Testing the API

### Option 1: Redoc Documentation
Visit `http://localhost:3000/docs` for interactive API documentation.

### Option 2: Insomnia/Postman
Import the collection from `backend/debug/insomnia_cronos_v1.json`

### Option 3: cURL
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@cronos.com", "password": "test123"}'

# Use the returned token in subsequent requests
curl http://localhost:3000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Test Credentials** (from seed data):
- Email: `test@cronos.com`
- Password: `test123`

## 📖 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/login` | Login and get JWT token | ❌ |
| GET | `/api/users` | List all users | ✅ |
| POST | `/api/users` | Create new user | ❌ |
| GET | `/api/projects` | List user's projects | ✅ |
| POST | `/api/projects` | Create new project | ✅ |
| GET | `/api/tasks` | List user's tasks | ✅ |
| POST | `/api/tasks` | Create new task | ✅ |
| POST | `/api/tasks/:id/start` | Start task timer | ✅ |
| POST | `/api/tasks/:id/stop` | Stop task timer | ✅ |

For complete documentation, visit `/docs`.

## 🧩 Project Structure

```
cronos/
├── backend/
│   ├── src/
│   │   ├── config/         # Environment and Swagger config
│   │   ├── controllers/    # Request handlers
│   │   ├── services/       # Business logic
│   │   ├── routes/         # API routes
│   │   ├── middlewares/    # Auth, validation, error handling
│   │   ├── schemas/        # Zod validation schemas
│   │   └── utils/          # Helpers
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   └── seed.ts         # Test data
│   ├── tests/              # Vitest tests
│   └── debug/              # Test files (gitignored)
└── frontend/               # Coming soon...
```

## 🧪 Development

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate test coverage
npm run test:coverage

# Seed database
npm run db:seed

# Reset database
npx prisma migrate reset
```

## 🗄️ Database Management

### Prisma Studio (Visual Database Browser)
Access a visual interface to view and edit your database:
```bash
npx prisma studio
```
Opens at `http://localhost:5555` - Perfect for inspecting data!

### Common Prisma Commands

```bash
# Generate Prisma Client (after schema changes)
npx prisma generate

# Create a new migration
npx prisma migrate dev --name your_migration_name

# Apply migrations to production
npx prisma migrate deploy

# Reset database (⚠️ deletes all data)
npx prisma migrate reset

# Sync schema without creating migrations (dev only)
npx prisma db push

# Seed the database
npm run db:seed

# View migration status
npx prisma migrate status
```

### Database Access via CLI
```bash
# PostgreSQL CLI (if using Docker)
docker exec -it cronos-db psql -U postgres -d cronos

# Or connect directly
psql postgresql://postgres:postgres@localhost:5432/cronos
```

## 🌱 Seed Data

The seed script creates:
- 1 test user (`test@cronos.com` / `test123`)
- 2 sample projects (Website Redesign, Mobile App Launch)
- 5 tasks with various statuses

## 🤝 Contributing

Contributions are welcome! This is an open-source project designed for small businesses and freelancers.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

Made with ❤️ for freelancers and small businesses.

---

**Note**: This is a self-hosted solution. Clone, install, and run on your own infrastructure. No external API keys required for basic functionality.
