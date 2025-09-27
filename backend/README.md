# Colbin Recruitment Prototype — Backend

## Setup
```bash
cp .env.example .env
npm i
npx prisma generate
npx prisma migrate dev -n init
npm run dev
```

## API Base
`http://localhost:4000/api`

## Endpoints
- `POST /auth/register` — body: `{ email, password, name? }` → sets HttpOnly cookie
- `POST /auth/login` — body: `{ email, password }` → sets HttpOnly cookie
- `POST /auth/logout` — clears cookie
- `GET /users/me` — requires auth
- `PUT /users/me` — requires auth, body: `{ name?, bio? }`

### Curl
```bash
# Register
curl -i -c cookie.txt -H "Content-Type: application/json"   -d '{"email":"a@b.com","password":"password123","name":"Alice"}'   http://localhost:4000/api/auth/register

# Me
curl -b cookie.txt http://localhost:4000/api/users/me

# Update
curl -i -b cookie.txt -H "Content-Type: application/json"   -X PUT -d '{"bio":"Building with Colbin!"}'   http://localhost:4000/api/users/me

# Logout
curl -i -b cookie.txt -X POST http://localhost:4000/api/auth/logout
```

## OpenAPI (snippet)
See `openapi.yaml` for a minimal spec.
```yaml
openapi: 3.0.3
info:
  title: Colbin Recruitment Prototype API
  version: 1.0.0
servers:
  - url: http://localhost:4000
paths:
  /api/auth/register:
    post: { summary: Register user and set auth cookie }
  /api/auth/login:
    post: { summary: Login and set auth cookie }
  /api/auth/logout:
    post: { summary: Clear auth cookie }
  /api/users/me:
    get: { summary: Get own profile }
    put: { summary: Update own profile }
```

## Notes
- Auth via JWT (1h) stored in **HttpOnly** cookie.
- Validation via Zod; centralized error handler.
- Security: helmet, bcrypt(12), CORS restricted, rate-limits on auth.
