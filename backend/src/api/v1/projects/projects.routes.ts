import { Router } from "express";
import {
  createProject,
  deleteProject,
  getProjects,
  reorderProjects,
  updateProject,
} from "./projects.controller";
import { requireAuth, requireRole } from "../../../middleware/requireAuth";

const router = Router();

router.get("/", getProjects);
router.post("/", requireAuth, requireRole("MASTER", "EDITOR"), createProject);
router.patch("/reorder", requireAuth, requireRole("MASTER", "EDITOR"), reorderProjects);
router.put("/:id", requireAuth, requireRole("MASTER", "EDITOR"), updateProject);
router.delete("/:id", requireAuth, requireRole("MASTER", "EDITOR"), deleteProject);

export default router;
