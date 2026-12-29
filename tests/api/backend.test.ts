import test from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import bcrypt from "bcryptjs";
import { prisma } from "@studio/database";

const PORT = 4099;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const TEST_ADMIN_EMAIL = "test-admin@yantrix.local";
const TEST_ADMIN_PASSWORD = "TestPassword!2026";
const TEST_VIEWER_EMAIL = "test-viewer@yantrix.local";

let serverProc: ChildProcess | null = null;
let adminCookie = "";
let viewerCookie = "";

async function waitForHealth() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`${BASE_URL}/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Backend test server did not become healthy in time");
}

test.before(async () => {
  const hash = await bcrypt.hash(TEST_ADMIN_PASSWORD, 10);
  await prisma.admin.upsert({
    where: { email: TEST_ADMIN_EMAIL },
    update: { passwordHash: hash, role: "MASTER", active: true },
    create: {
      email: TEST_ADMIN_EMAIL,
      passwordHash: hash,
      role: "MASTER",
      active: true,
    },
  });

  await prisma.admin.upsert({
    where: { email: TEST_VIEWER_EMAIL },
    update: { passwordHash: hash, role: "VIEWER", active: true },
    create: {
      email: TEST_VIEWER_EMAIL,
      passwordHash: hash,
      role: "VIEWER",
      active: true,
    },
  });

  serverProc = spawn("npx", ["tsx", "backend/src/index.ts"], {
    env: {
      ...process.env,
      PORT: String(PORT),
      NODE_ENV: "test",
      JWT_SECRET: "test-jwt-secret-for-integration-suite",
      ALLOWED_ORIGINS: "http://localhost:3000,http://localhost:3001",
    },
    shell: true,
    stdio: "ignore",
  });

  await waitForHealth();
});

test.after(async () => {
  if (serverProc) {
    serverProc.kill();
  }
  await prisma.inquiry.deleteMany({ where: { email: { endsWith: "@yantrix-test.local" } } });
  await prisma.project.deleteMany({ where: { slug: { startsWith: "test-proj-" } } });
  await prisma.capabilityNode.deleteMany({ where: { label: { startsWith: "TestNode-" } } });
  await prisma.admin.deleteMany({
    where: { email: { in: [TEST_ADMIN_EMAIL, TEST_VIEWER_EMAIL] } },
  });
  await prisma.$disconnect();
});

test("GET /health returns 200 OK", async () => {
  const res = await fetch(`${BASE_URL}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "OK");
});

test("Unauthenticated requests cannot access protected routes or drafts", async () => {
  const inqRes = await fetch(`${BASE_URL}/api/v1/inquiries`);
  assert.equal(inqRes.status, 401);

  const createRes = await fetch(`${BASE_URL}/api/v1/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "X", description: "Y", year: 2026 }),
  });
  assert.equal(createRes.status, 401);

  // Forged Authorization header must not bypass draft filter
  const forgedRes = await fetch(`${BASE_URL}/api/v1/projects`, {
    headers: { Authorization: "Bearer forged.jwt.token" },
  });
  assert.equal(forgedRes.status, 200);
  const projects = await forgedRes.json();
  assert.ok(projects.every((p: { published: boolean }) => p.published === true));
});

test("Admin login sets HttpOnly cookie and enforces RBAC", async () => {
  const loginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: TEST_ADMIN_EMAIL,
      password: TEST_ADMIN_PASSWORD,
    }),
  });
  assert.equal(loginRes.status, 200);
  const loginBody = await loginRes.json();
  assert.equal(loginBody.token, undefined);
  assert.equal(loginBody.admin.email, TEST_ADMIN_EMAIL);

  const setCookie = loginRes.headers.get("set-cookie") || "";
  assert.ok(setCookie.includes("admin_token="));
  assert.ok(setCookie.toLowerCase().includes("httponly"));
  adminCookie = setCookie.split(";")[0];

  const viewerLogin = await fetch(`${BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: TEST_VIEWER_EMAIL,
      password: TEST_ADMIN_PASSWORD,
    }),
  });
  viewerCookie = (viewerLogin.headers.get("set-cookie") || "").split(";")[0];

  // VIEWER cannot mutate projects (403 Forbidden)
  const forbiddenRes = await fetch(`${BASE_URL}/api/v1/projects`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: viewerCookie,
    },
    body: JSON.stringify({
      title: "Forbidden Proj",
      description: "Should fail",
      year: 2026,
    }),
  });
  assert.equal(forbiddenRes.status, 403);
});

test("Project CRUD lifecycle works end-to-end", async () => {
  const slug = `test-proj-${Date.now()}`;
  const createRes = await fetch(`${BASE_URL}/api/v1/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      title: "Test ERP Platform",
      slug,
      description: "End-to-end test project description",
      year: 2026,
      published: false,
      featured: true,
      categories: ["ERP"],
      technologies: ["Next.js", "PostgreSQL"],
      media: [{ url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe", type: "IMAGE", order: 1 }],
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.published, false);

  // Draft hidden from public
  const publicBefore = await (await fetch(`${BASE_URL}/api/v1/projects`)).json();
  assert.equal(publicBefore.some((p: { id: string }) => p.id === created.id), false);

  // Publish project
  const updateRes = await fetch(`${BASE_URL}/api/v1/projects/${created.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ published: true }),
  });
  assert.equal(updateRes.status, 200);

  const publicAfter = await (await fetch(`${BASE_URL}/api/v1/projects`)).json();
  assert.equal(publicAfter.some((p: { id: string }) => p.id === created.id), true);

  // Delete project
  const delRes = await fetch(`${BASE_URL}/api/v1/projects/${created.id}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });
  assert.equal(delRes.status, 200);
});

test("Capability CRUD validates self-loops and duplicates", async () => {
  const n1Res = await fetch(`${BASE_URL}/api/v1/capabilities/nodes`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ label: `TestNode-A-${Date.now()}`, domain: "ERP", color: "#C5CBD3", size: 3 }),
  });
  assert.equal(n1Res.status, 201);
  const n1 = await n1Res.json();

  const n2Res = await fetch(`${BASE_URL}/api/v1/capabilities/nodes`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ label: `TestNode-B-${Date.now()}`, domain: "API", color: "#EEF0F4", size: 2 }),
  });
  assert.equal(n2Res.status, 201);
  const n2 = await n2Res.json();

  // Reject self-loop
  const selfLoop = await fetch(`${BASE_URL}/api/v1/capabilities/edges`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ sourceId: n1.id, targetId: n1.id, weight: 1 }),
  });
  assert.equal(selfLoop.status, 400);

  const edgeRes = await fetch(`${BASE_URL}/api/v1/capabilities/edges`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ sourceId: n1.id, targetId: n2.id, weight: 2 }),
  });
  assert.equal(edgeRes.status, 201);
  const edge = await edgeRes.json();

  // Reject duplicate
  const dupEdge = await fetch(`${BASE_URL}/api/v1/capabilities/edges`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ sourceId: n2.id, targetId: n1.id, weight: 2 }),
  });
  assert.equal(dupEdge.status, 409);

  await fetch(`${BASE_URL}/api/v1/capabilities/edges/${edge.id}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });
  await fetch(`${BASE_URL}/api/v1/capabilities/nodes/${n1.id}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });
  await fetch(`${BASE_URL}/api/v1/capabilities/nodes/${n2.id}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });
});

test("Enquiry validation and durable persistence", async () => {
  const invalidRes = await fetch(`${BASE_URL}/api/v1/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "X", email: "bad" }),
  });
  assert.equal(invalidRes.status, 400);

  const validRes = await fetch(`${BASE_URL}/api/v1/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Client",
      email: "client@yantrix-test.local",
      budget: "₹1.5L – ₹4L",
      services: "erp",
      timeline: "1 – 3 months",
      notes: "Need GST billing and inventory",
    }),
  });
  assert.equal(validRes.status, 201);
  const created = await validRes.json();
  assert.ok(created.id);
  assert.equal(created.notificationStatus, "PENDING");
});
