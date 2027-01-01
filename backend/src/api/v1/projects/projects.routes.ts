import { Router } from "express";
import { getProjects, updateProject } from "./projects.controller";
import { requireAuth, requireCsrf } from "../../../middleware/requireAuth";

const router = Router();

router.get("/", getProjects);
router.put("/:id", requireAuth, requireCsrf, updateProject);

export default router;
