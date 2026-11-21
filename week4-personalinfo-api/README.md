# Personal Information API

A mini portfolio Express API built for Week 4 of B-Tech Web Application Development.

## Setup

```bash
npm install
npm run dev      # starts server with nodemon on http://localhost:3000
```

Open `http://localhost:3000` in your browser to see the frontend.

---

## Endpoints

### GET /about

Returns personal information.

**Example:**
```
GET http://localhost:3000/about
```
**Response 200:**
```json
{
  "name": "Glaine",
  "course": "B-Tech Web Application Development",
  "bio": "A passionate developer learning to build full-stack web applications with Node.js and Express.",
  "location": "Nigeria"
}
```

---

### GET /skills

Returns all skills.

**Example:**
```
GET http://localhost:3000/skills
```
**Response 200:**
```json
[
  { "id": 1, "name": "HTML", "level": "Advanced" },
  { "id": 2, "name": "CSS", "level": "Intermediate" },
  { "id": 3, "name": "JavaScript", "level": "Intermediate" },
  { "id": 4, "name": "Node.js", "level": "Beginner" },
  { "id": 5, "name": "Express", "level": "Beginner" },
  { "id": 6, "name": "Git", "level": "Intermediate" }
]
```

---

### GET /skills/:id

Returns one skill by its `id`.

**Example:**
```
GET http://localhost:3000/skills/2
```
**Response 200:**
```json
{ "id": 2, "name": "CSS", "level": "Intermediate" }
```
**Response 404:**
```json
{ "error": "Skill 9 not found" }
```

---

### POST /contact

Saves a contact message. All three fields are required.

**Example:**
```
POST http://localhost:3000/contact
Content-Type: application/json

{
  "name": "Ada",
  "email": "ada@example.com",
  "message": "Great portfolio!"
}
```
**Response 201:**
```json
{
  "message": "Message received!",
  "data": { "id": 1, "name": "Ada", "email": "ada@example.com", "message": "Great portfolio!" }
}
```
**Response 400 (missing field):**
```json
{ "error": "All fields are required: name, email, message" }
```

---

### GET /search?q=

Searches skills whose name contains `q` (case-insensitive).

**Example:**
```
GET http://localhost:3000/search?q=java
```
**Response 200:**
```json
[
  { "id": 3, "name": "JavaScript", "level": "Intermediate" }
]
```
**Response 400 (missing q):**
```json
{ "error": "Query parameter 'q' is required" }
```

---

### GET /contact *(Bonus — API key protected)*

Returns all saved contact messages. Requires the header `x-api-key: secret123`.

**Example:**
```
GET http://localhost:3000/contact
x-api-key: secret123
```
**Response 200:**
```json
[
  { "id": 1, "name": "Ada", "email": "ada@example.com", "message": "Great portfolio!" }
]
```
**Response 401:**
```json
{ "error": "Unauthorized: invalid API key" }
```
