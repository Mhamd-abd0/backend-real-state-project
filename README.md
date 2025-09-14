# RealEstate Auth Backend

Node.js + Express + MongoDB authentication service with JWT access + refresh tokens.

## Scripts

- start: `node server.js`
- dev: `nodemon server.js`

## Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Update the values in `.env` file:
   - `MONGO_URI`: Your MongoDB connection string
   - `JWT_SECRET`: A secure random string for JWT signing
   - `REFRESH_TOKEN_SECRET`: A different secure random string for refresh tokens
   - `CLIENT_URL`: Your frontend application URL
   - `NODE_ENV`: Set to 'production' for production deployment

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the server:
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## Endpoints

- POST `/api/auth/register` { name, email, password }
- POST `/api/auth/login` { email, password }
- POST `/api/auth/logout` {}
- POST `/api/auth/refresh` {} or { token }
- GET `/api/auth/me` Bearer access token

## Notes

- Email is used for login. Username is not allowed.
- Use HTTPS and secure cookies in production.
