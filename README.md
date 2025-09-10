# RealEstate Auth Backend

Node.js + Express + MongoDB authentication service with JWT access + refresh tokens.

## Scripts

- start: `node server.js`
- dev: `nodemon server.js`

## Environment

Copy `.env.example` to `.env` and adjust values.

## Endpoints

- POST `/api/auth/register` { name, email, password }
- POST `/api/auth/login` { email, password }
- POST `/api/auth/logout` {}
- POST `/api/auth/refresh` {} or { token }
- GET `/api/auth/me` Bearer access token

## Notes

- Email is used for login. Username is not allowed.
- Use HTTPS and secure cookies in production.
