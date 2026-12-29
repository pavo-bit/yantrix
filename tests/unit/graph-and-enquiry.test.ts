import test from "node:test";
import assert from "node:assert/strict";
import {
  computeSphericalPositions,
  getConnectedNodeIds,
  validateGraph,
  type GraphEdge,
  type GraphNode,
} from "../../web/src/features/capabilities/utils/layout";
import { validateEnquiryPayload } from "../../web/src/features/enquiry/schema";
import { loadBackendEnv } from "../../backend/src/config/env";

test("computeSphericalPositions handles 0 nodes", () => {
  const result = computeSphericalPositions([]);
  assert.deepEqual(result, {});
});

test("computeSphericalPositions places 1 node at origin without NaN", () => {
  const single: GraphNode[] = [
    { id: "n1", label: "ERP", domain: "Core", color: "#C5CBD3", size: 3 },
  ];
  const result = computeSphericalPositions(single);
  assert.deepEqual(result.n1, { x: 0, y: 0, z: 0 });
  assert.equal(Number.isNaN(result.n1.y), false);
});

test("computeSphericalPositions distributes N nodes with finite coordinates", () => {
  const nodes: GraphNode[] = [
    { id: "1", label: "A", domain: "D", color: "#C5CBD3", size: 2 },
    { id: "2", label: "B", domain: "D", color: "#C5CBD3", size: 2 },
    { id: "3", label: "C", domain: "D", color: "#C5CBD3", size: 2 },
  ];
  const result = computeSphericalPositions(nodes, 5);
  assert.equal(Object.keys(result).length, 3);
  for (const pos of Object.values(result)) {
    assert.ok(Number.isFinite(pos.x));
    assert.ok(Number.isFinite(pos.y));
    assert.ok(Number.isFinite(pos.z));
  }
});

test("validateGraph strips dangling edges, self-loops, duplicates, and black-on-black color", () => {
  const nodes: GraphNode[] = [
    { id: "a", label: "React", domain: "Frontend", color: "#000000", size: 3 },
    { id: "b", label: "Next.js", domain: "Frontend", color: "#EEF0F4", size: 4 },
  ];
  const edges: GraphEdge[] = [
    { id: "e1", sourceId: "a", targetId: "b", weight: 2 },
    { id: "e2", sourceId: "b", targetId: "a", weight: 2 }, // reverse duplicate
    { id: "e3", sourceId: "a", targetId: "a", weight: 1 }, // self-loop
    { id: "e4", sourceId: "a", targetId: "missing", weight: 1 }, // dangling
  ];

  const validated = validateGraph(nodes, edges);
  assert.equal(validated.nodes[0].color, "#C5CBD3");
  assert.equal(validated.edges.length, 1);
  assert.equal(validated.edges[0].id, "e1");

  const connected = getConnectedNodeIds("a", validated.edges);
  assert.deepEqual(Array.from(connected).sort(), ["a", "b"]);
});

test("validateEnquiryPayload validates fields and requires consent", () => {
  const bad = validateEnquiryPayload({
    service: "erp",
    budget: "₹1.5L – ₹4L",
    timeline: "1 – 3 months",
    name: "A",
    email: "not-an-email",
    consent: false,
  });
  assert.ok(bad.fieldErrors);
  assert.ok(bad.fieldErrors.name);
  assert.ok(bad.fieldErrors.email);
  assert.ok(bad.fieldErrors.consent);

  const good = validateEnquiryPayload({
    service: "erp",
    budget: "₹1.5L – ₹4L",
    timeline: "1 – 3 months",
    name: "Mayuresh Mohanty",
    email: "mayuresh@example.com",
    phone: "+91 9800000000",
    company: "Yantrix",
    notes: "Inventory and GST billing",
    consent: true,
  });
  assert.equal(good.fieldErrors, undefined);
  assert.equal(good.data?.email, "mayuresh@example.com");
});

test("loadBackendEnv throws when JWT_SECRET is missing", () => {
  const prev = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  assert.throws(() => loadBackendEnv(), /JWT_SECRET/);
  if (prev !== undefined) process.env.JWT_SECRET = prev;
});
