# Expense Tracker

A simple full-stack expense tracker built with Express and MongoDB. The app lets you add expenses, view them in a table, and delete entries from a browser-based UI. It is also configured for Vercel deployment through the serverless entrypoint in `api/index.js`.

## Features

- Add expenses with amount, category, and date.
- View all saved expenses sorted by date.
- Delete individual expenses.
- See the running total of recorded expenses.
- Health check endpoint for deployment verification.

## Tech Stack

- Node.js
- Express
- MongoDB with Mongoose
- Vanilla JavaScript frontend
- Vercel deployment support

## Project Structure

- `server.js` - Main Express app and MongoDB connection logic.
- `api/index.js` - Vercel serverless entrypoint.
- `public/` - Frontend files served by Express.
- `.env.example` - Sample environment variables.
- `DEPLOY_VERCEL.md` - Additional Vercel deployment notes.

## Prerequisites

- Node.js 18 or newer.
- A MongoDB database, preferably MongoDB Atlas for deployment.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root based on `.env.example`:

   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/expense_tracker?retryWrites=true&w=majority&appName=Cluster0
   PORT=3000
   ```

3. Start the app:

   ```bash
   npm start
   ```

4. Open the app in your browser:

   ```
   http://localhost:3000
   ```

## Environment Variables

- `MONGODB_URI` - Required. MongoDB connection string with a database name included in the path.
- `PORT` - Optional. Defaults to `3000` locally.

The app validates the MongoDB URI and returns clear errors if the database name is missing or the connection fails.

## API Endpoints

### `GET /health`

Returns a basic status response and current MongoDB connection state.

Example response:

```json
{
  "ok": true,
  "dbState": 1
}
```

### `GET /expenses`

Returns all saved expenses sorted by date descending.

### `POST /expenses`

Creates a new expense.

Request body:

```json
{
  "amount": 120.5,
  "category": "Food",
  "date": "2026-07-22"
}
```

### `DELETE /expenses/:id`

Deletes an expense by MongoDB document id.

## Deploying to Vercel

This project is already configured for Vercel with `vercel.json` and `api/index.js`.

1. Set `MONGODB_URI` in your Vercel project environment variables.
2. Deploy the project with the Vercel CLI:

   ```bash
   vercel
   ```

3. For production:

   ```bash
   vercel --prod
   ```

For a more detailed deployment checklist, see [DEPLOY_VERCEL.md](DEPLOY_VERCEL.md).

## Notes

- The frontend is served from the `public/` folder.
- Data is stored in MongoDB, not in local JSON files.
- If you are deploying to Vercel, make sure your MongoDB Atlas network access allows connections from your deployed app.