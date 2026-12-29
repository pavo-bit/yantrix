import { Router } from "express";
import { getCapabilities, createNode, updateNode, deleteNode } from "./capabilities.controller";
import { requireAuth } from "../../../middleware/requireAuth";

const router = Router();

router.get("/", getCapabilities);
router.post("/nodes", requireAuth, createNode);
router.put("/nodes/:id", requireAuth, updateNode);
router.delete("/nodes/:id", requireAuth, deleteNode);

export default router;
