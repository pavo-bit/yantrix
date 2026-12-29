import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import projectRoutes from "./api/v1/projects/projects.routes";
import capabilityRoutes from "./api/v1/capabilities/capabilities.routes";
import inquiryRoutes from "./api/v1/inquiries/inquiries.routes";
import authRoutes from "./api/v1/auth/auth.routes";
import { getBackendEnv, type BackendEnv } from "./config/env";

let env: BackendEnv;
try {
  env = getBackendEnv();
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}

const app = express();

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "100kb" }));

app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/capabilities", capabilityRoutes);
app.use("/api/v1/inquiries", inquiryRoutes);
app.use("/api/v1/auth", authRoutes);

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "OK" });
});

app.listen(env.port, () => {
  console.log(`API Server running on port ${env.port} (${env.nodeEnv})`);
});
