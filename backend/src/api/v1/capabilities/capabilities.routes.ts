import { Router } from "express";
import { getCapabilities, createNode, updateNode, deleteNode } from "./capabilities.controller";
import { requireAuth, requireCsrf } from "../../../middleware/requireAuth";

const router = Router();

router.get("/", getCapabilities);
router.post("/nodes", requireAuth, requireCsrf, createNode);
router.put("/nodes/:id", requireAuth, requireCsrf, updateNode);
router.delete("/nodes/:id", requireAuth, requireCsrf, deleteNode);

export default router;
