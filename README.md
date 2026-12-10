# Collaborative To-Do — Server

This folder contains the backend API for the Collaborative To-Do project. It is a small Node.js server that receives task requests, reads and writes tasks in MongoDB, and sends JSON responses to the client.

## How the server works

1. When the server starts, `index.js` loads settings from `.env`, creates the Express application, and enables JSON request bodies.
2. The server connects to MongoDB using `MONGO_URI`. It starts listening for requests only after the database connection succeeds.
3. Requests to `/` return a short message confirming that the API is running.
4. Requests beginning with `/api/task` are passed to the task routes in `routes/taskRoutes.js`.
5. The task routes use the `Task` model in `model/Task.js` to validate and read or change task documents in MongoDB.
6. If a route passes an error to Express, the global error handler logs it and responds with an internal-server-error message.

In short:

```text
Client -> Express server -> task route -> Task model -> MongoDB
Client <- JSON response  <- task route <- Task model <- MongoDB
```

## Project files

| File or folder | Purpose |
| --- | --- |
| `index.js` | Loads configuration, sets up Express and JSON parsing, registers routes and error handling, connects to the database, and starts the server. |
| `config/taskdb.js` | Connects Mongoose to MongoDB using `MONGO_URI`. |
| `model/Task.js` | Defines the shape and validation rules for a task. |
| `routes/taskRoutes.js` | Defines the task API endpoints. |
| `.env` | Holds local configuration such as the MongoDB connection string. Do not commit this file or share its credentials. |

## Requirements

- Node.js and npm
- A MongoDB database (local or hosted)

## Run locally

1. Open a terminal in this `Server` folder.
2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create or update a `.env` file in this folder with your MongoDB connection string:

   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/collaborative-todo
   ```

   Replace the example value with the connection string for your own MongoDB database. Keep real credentials private.

4. Start the server:

   ```bash
   npm run dev
   ```

   `npm run dev` uses Nodemon and restarts the server when files change. To run it without Nodemon, use `npm start`.

The server uses port `5002` by default. When it starts successfully, the terminal prints the URL. You can check the root endpoint at `http://localhost:5002/`.

## Task data

A task document has these fields:

| Field | Type | Details |
| --- | --- | --- |
| `title` | String | Required, trimmed, and limited to 100 characters. |
| `description` | String | Optional. |
| `isCompleted` | Boolean | Defaults to `false`. |
| `dueDate` | Date | Optional. |
| `createdAt` / `updatedAt` | Date | Added and maintained automatically by Mongoose timestamps. |

MongoDB also assigns each task an `_id`, which is used by the single-task, update, and delete endpoints.

## API endpoints

The task routes are mounted at `/api/task`. Send and receive task data as JSON.

| Method | URL | Purpose |
| --- | --- | --- |
| `POST` | `/api/task` | Create a task. Send fields such as `title`, `description`, `isCompleted`, and `dueDate` in the JSON body. On success, returns the created task with status `201`. |
| `GET` | `/api/task` | Intended to list tasks. The optional `?completed=true` or `?completed=false` query filters by completion state. **Currently incomplete:** the route loads tasks from MongoDB but does not send them in a response. |
| `GET` | `/api/task/:id` | Find one task by its MongoDB ID. Returns the task, or a `404` response if no task exists. |
| `PUT` | `/api/task/:id` | Intended to update a task by ID. **Currently incomplete:** the route does not pass an update body to MongoDB, so task updates are not implemented yet. |
| `DELETE` | `/api/task/:id` | Delete a task by ID. Returns the deleted task, or a `404` response if no task exists. |

Example create request:

```http
POST /api/task
Content-Type: application/json
```

```json
{
  "title": "Plan the project",
  "description": "Agree on the next steps",
  "dueDate": "2026-12-20"
}
```

## Current limitations

- The list-tasks endpoint does not currently return the tasks it finds.
- The update endpoint does not currently apply the JSON body as an update.
- The port is currently set to `5002` in `index.js`; setting a `PORT` variable in `.env` will not change it.

These notes describe the current server code; the endpoints above can be completed in the implementation as the project develops.