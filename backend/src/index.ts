import express from "express";
import helmet from "helmet";
import cors from "cors";
import projectRoutes from "./api/v1/projects/projects.routes";
import capabilityRoutes from "./api/v1/capabilities/capabilities.routes";
import inquiryRoutes from "./api/v1/inquiries/inquiries.routes";
import authRoutes from "./api/v1/auth/auth.routes";

const app = express();
const port = process.env.PORT || 4000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/capabilities", capabilityRoutes);
app.use("/api/v1/inquiries", inquiryRoutes);
app.use("/api/v1/auth", authRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

app.listen(port, () => {
  console.log(`API Server running on http://localhost:${port}`);
});
