import { Router } from "express";
import { getProjects, updateProject } from "./projects.controller";
import { requireAuth } from "../../../middleware/requireAuth";

const router = Router();

router.get("/", getProjects);
router.put("/:id", requireAuth, updateProject);

export default router;
