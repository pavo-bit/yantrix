import { Router } from "express";
import {
  createEdge,
  createNode,
  deleteEdge,
  deleteNode,
  getCapabilities,
  updateEdge,
  updateNode,
} from "./capabilities.controller";
import { requireAuth, requireRole } from "../../../middleware/requireAuth";

const router = Router();

router.get("/", getCapabilities);
router.post("/nodes", requireAuth, requireRole("MASTER", "EDITOR"), createNode);
router.put("/nodes/:id", requireAuth, requireRole("MASTER", "EDITOR"), updateNode);
router.delete("/nodes/:id", requireAuth, requireRole("MASTER", "EDITOR"), deleteNode);
router.post("/edges", requireAuth, requireRole("MASTER", "EDITOR"), createEdge);
router.put("/edges/:id", requireAuth, requireRole("MASTER", "EDITOR"), updateEdge);
router.delete("/edges/:id", requireAuth, requireRole("MASTER", "EDITOR"), deleteEdge);

export default router;
