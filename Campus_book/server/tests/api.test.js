import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { createApp } from "../app.js";
import { seedBooksIfEmpty } from "../config/seed.js";
import User from "../models/User.js";

const dbDir = "/tmp/cb-mongo-unit-test";
let mongod;
let httpServer;
let baseUrl;

before(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-0123456789abcdef0123456789abcdef";
  fs.rmSync(dbDir, { recursive: true, force: true });
  fs.mkdirSync(dbDir, { recursive: true });

  mongod = spawn("mongod", [
    "--dbpath", dbDir,
    "--port", "27020",
    "--bind_ip", "127.0.0.1",
    "--quiet"
  ], { stdio: ["ignore", "pipe", "pipe"] });

  const uri = "mongodb://127.0.0.1:27020/campusbooks_test_suite";
  for (let i = 0; i < 40; i += 1) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 500 });
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }

  await seedBooksIfEmpty();
  const app = createApp({ enableLogger: false });
  await new Promise((resolve) => {
    httpServer = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${httpServer.address().port}`;
});

after(async () => {
  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  await mongoose.disconnect().catch(() => {});
  if (mongod) mongod.kill("SIGTERM");
  fs.rmSync(dbDir, { recursive: true, force: true });
});

test("serves client HTML and lists seeded books", async () => {
  const htmlRes = await fetch(`${baseUrl}/`);
  assert.equal(htmlRes.status, 200);
  const html = await htmlRes.text();
  assert.ok(html.includes("CampusBooks"));

  const res = await fetch(`${baseUrl}/api/books`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.data.length, 6);
});

test("supports search route before :id and validates bad/missing IDs", async () => {
  const searchRes = await fetch(`${baseUrl}/api/books/search?title=Algorithms`);
  assert.equal(searchRes.status, 200);
  const searchBody = await searchRes.json();
  assert.equal(searchBody.data.length, 1);

  const badIdRes = await fetch(`${baseUrl}/api/books/not-a-real-id`);
  assert.equal(badIdRes.status, 400);

  const missingId = new mongoose.Types.ObjectId().toString();
  const missingRes = await fetch(`${baseUrl}/api/books/${missingId}`);
  assert.equal(missingRes.status, 404);
});

test("returns JSON 404 for unknown API endpoints", async () => {
  const res = await fetch(`${baseUrl}/api/unknown`);
  assert.equal(res.status, 404);
  assert.ok(res.headers.get("content-type")?.includes("application/json"));
  const body = await res.json();
  assert.equal(body.success, false);
});

test("enforces JWT authentication, role/owner permissions, and validation", async () => {
  const unauthPost = await fetch(`${baseUrl}/api/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Unauthorized Book", author: "Anon", price: 10 })
  });
  assert.equal(unauthPost.status, 401);

  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Maya Lin", email: "maya@uni.edu", password: "password123" })
  });
  assert.equal(regRes.status, 201);
  const regBody = await regRes.json();
  assert.equal(regBody.data.user.password, undefined);
  const mayaToken = regBody.data.token;

  const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Maya", email: "maya@uni.edu", password: "password123" })
  });
  assert.equal(dupRes.status, 409);

  const badPass = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "maya@uni.edu", password: "wrong" })
  });
  const badEmail = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "missing@uni.edu", password: "wrong" })
  });
  assert.equal(badPass.status, 401);
  assert.equal(badEmail.status, 401);
  assert.equal((await badPass.json()).message, (await badEmail.json()).message);

  const badBook = await fetch(`${baseUrl}/api/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${mayaToken}` },
    body: JSON.stringify({ author: "No Title", price: 20 })
  });
  assert.equal(badBook.status, 400);

  const createRes = await fetch(`${baseUrl}/api/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${mayaToken}` },
    body: JSON.stringify({
      title: "Operating Systems",
      author: "Silberschatz",
      course: "Computer Science",
      condition: "Good",
      price: 35
    })
  });
  assert.equal(createRes.status, 201);
  const createdBook = (await createRes.json()).data;

  const patchRes = await fetch(`${baseUrl}/api/books/${createdBook._id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${mayaToken}` },
    body: JSON.stringify({ status: "sold" })
  });
  assert.equal(patchRes.status, 200);
  assert.equal((await patchRes.json()).data.status, "sold");

  const reg2Res = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Theo R.", email: "theo@uni.edu", password: "password123" })
  });
  const theoToken = (await reg2Res.json()).data.token;

  const forbiddenDelete = await fetch(`${baseUrl}/api/books/${createdBook._id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${theoToken}` }
  });
  assert.equal(forbiddenDelete.status, 403);

  await User.updateOne({ email: "theo@uni.edu" }, { role: "admin" });
  const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "theo@uni.edu", password: "password123" })
  });
  const adminToken = (await adminLogin.json()).data.token;

  const adminDelete = await fetch(`${baseUrl}/api/books/${createdBook._id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(adminDelete.status, 200);
});
