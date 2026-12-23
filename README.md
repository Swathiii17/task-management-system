# Task Management System — Node.js & MongoDB

REST API for managing tasks using Node.js, Express, MongoDB and Mongoose.

## Features
- Create, view, update and delete tasks
- Mongoose schema validation and automatic timestamps
- Default status `Pending`, priority `Medium`
- Filter by status/priority, search title, sort by created/due date
- Summary counts, pagination and overdue-task filter
- JSON error responses and environment variables

## Run locally
1. Install Node.js LTS and MongoDB Community Server, or create a MongoDB Atlas cluster.
2. Open this folder in VS Code and run `npm install`.
3. Copy `.env.example` to a new file named `.env`.
4. For local MongoDB, use `MONGODB_URI=mongodb://127.0.0.1:27017/task_management`. For Atlas, paste your own connection string and ensure the database user/network access are configured.
5. Start with `npm run dev`.
6. Visit `http://localhost:5000/`; you should see the API status JSON.

Never upload `.env` or `node_modules` to GitHub. `.gitignore` excludes them.

## Task fields
`_id` (ObjectId), `title` (required string), `description` (optional string), `status` (Pending/In Progress/Completed), `priority` (Low/Medium/High), `dueDate` (optional date), `createdAt`, `updatedAt`.

## Endpoints

| Method | URL | Purpose |
|---|---|---|
| GET | `/` | Health check |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks` | List tasks |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats` | Task counts |

### Create request (POST /api/tasks)
Choose Body → raw → JSON in Postman:
```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-30"
}
```
Only title is required. Defaults are applied when status/priority are omitted.

### Query examples
- `/api/tasks?status=Pending`
- `/api/tasks?priority=High`
- `/api/tasks?search=assignment`
- `/api/tasks?sort=latest` (also `oldest` or `dueDate`)
- `/api/tasks?page=1&limit=5`
- `/api/tasks?overdue=true`
- Combine query parameters, e.g. `/api/tasks?status=Pending&priority=High&sort=latest`

PATCH accepts only fields being changed, e.g. `{"status":"In Progress"}`.
Status codes: 200 success, 201 created, 400 invalid input/ID, 404 missing task/route, 500 server error.

## Postman
Import `postman/Task Management API.postman_collection.json`. Set `baseUrl` to `http://localhost:5000`. Run Health Check, Create Task, Get All Tasks, Get Task By ID, Update Task, Statistics and Delete Task. The create request saves the generated ID as `taskId` for later requests.

## Folder structure
```text
config/db.js
models/taskModel.js
controllers/taskController.js
routes/taskRoutes.js
middleware/errorMiddleware.js
postman/Task Management API.postman_collection.json
server.js
.env.example
.gitignore
package.json
README.md
```

## Submission checklist
- Push source to a public GitHub repository.
- Use MongoDB Atlas for the deployed database.
- Deploy on Render/Railway and configure `MONGODB_URI` in environment settings; use the platform PORT.
- Add live API URL here after deployment.
- Export Postman collection and capture successful CRUD and error-response screenshots.
- Make at least 12 meaningful commits.
- Prepare a 2–3 minute demo if required.

## AI usage note
AI assistance was used to help draft the folder structure, code, README and Postman collection. Review and understand every file, run all endpoints and be ready to explain the implementation.

This ZIP does not include database credentials, GitHub hosting, a live deployment or Postman screenshots; those require your own accounts and setup.
