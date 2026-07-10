# 01Assignment

This project is a small Node.js server built with Express.

## What `server.js` does

- Starts a web server on port `3000`.
- Shows a JSON response at `/` to confirm the server is working.
- Shows a greeting message at `/api/hello`.
- Adds a timestamp to the `/api/hello` response so you can see when it was requested.

## How it works

- `express` is loaded to make the server easier to build.
- `app` is the main server object.
- `app.get('/')` handles requests to the home page.
- `app.get('/api/hello')` handles requests to the hello API.
- `app.listen(...)` starts the server and keeps it running.

## Run it

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the server:

   ```bash
   node server.js
   ```

3. Open these in your browser:

   - `http://localhost:3000/`
   - `http://localhost:3000/api/hello`
