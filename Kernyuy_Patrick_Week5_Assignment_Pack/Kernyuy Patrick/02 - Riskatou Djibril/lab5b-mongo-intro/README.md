# Lab 5B - First Steps with MongoDB

Student: Riskatou Djibril

## Files
- `test-connection.js` connects to MongoDB and disconnects after the check.
- `models/Student.js` contains the Student schema and model.
- `add-students.js` creates two sample records, reads all students and finds students aged 20 or above.
- `.env` contains the local database URI and is ignored by Git.
- `.env.example` shows the setting name without a real password.
- `answers.txt` explains the duplicate index and validation errors.

## Run
```bash
npm install
node test-connection.js
node add-students.js
```

The example is set to local MongoDB at `127.0.0.1`. To use Atlas, replace the value of `MONGO_URI` in `.env` with your own Atlas connection string. Do not commit `.env`.

Run `add-students.js` once for the normal result. Running it again with the same email intentionally demonstrates the duplicate-key error from the lab.
