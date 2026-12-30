import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const catWebGL = await prisma.category.upsert({
    where: { name: "WebGL" },
    update: {},
    create: { name: "WebGL" },
  });

  const catEcommerce = await prisma.category.upsert({
    where: { name: "E-Commerce" },
    update: {},
    create: { name: "E-Commerce" },
  });

  const catPortfolio = await prisma.category.upsert({
    where: { name: "Personal Portfolio" },
    update: {},
    create: { name: "Personal Portfolio" },
  });

  const techThree = await prisma.technology.upsert({
    where: { name: "Three.js" },
    update: {},
    create: { name: "Three.js" },
  });

  const techNext = await prisma.technology.upsert({
    where: { name: "Next.js" },
    update: {},
    create: { name: "Next.js" },
  });

  const techEditorial = await prisma.technology.upsert({
    where: { name: "Editorial UI" },
    update: {},
    create: { name: "Editorial UI" },
  });

  await prisma.project.upsert({
    where: { slug: "quantum-odyssey" },
    update: {},
    create: {
      title: "Quantum Odyssey",
      slug: "quantum-odyssey",
      description: "An interactive journey through quantum mechanics using WebGL.",
      year: 2026,
      client: "CERN",
      published: true,
      featured: true,
      order: 1,
      categories: { connect: [{ id: catWebGL.id }] },
      technologies: { connect: [{ id: techThree.id }, { id: techNext.id }] },
      media: {
        create: [
          { url: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1000&auto=format&fit=crop", type: "IMAGE", order: 1 }
        ]
      }
    },
  });

  await prisma.project.upsert({
    where: { slug: "aether-apparel" },
    update: {},
    create: {
      title: "Aether Apparel",
      slug: "aether-apparel",
      description: "A luxury e-commerce experience with 3D product configurators.",
      year: 2025,
      client: "Aether",
      published: true,
      featured: true,
      order: 2,
      categories: { connect: [{ id: catEcommerce.id }, { id: catWebGL.id }] },
      technologies: { connect: [{ id: techThree.id }, { id: techNext.id }] },
      media: {
        create: [
          { url: "https://images.unsplash.com/photo-1558769132-cb1fac08b49b?q=80&w=1000&auto=format&fit=crop", type: "IMAGE", order: 1 }
        ]
      }
    },
  });

  await prisma.project.upsert({
    where: { slug: "anupam-jena-portfolio" },
    update: {
      liveUrl: "https://anupamjena.netlify.app/",
      published: true,
      featured: true,
      order: 3,
    },
    create: {
      title: "Anupam Jena — Portfolio",
      slug: "anupam-jena-portfolio",
      description: "Personal academic and engineering portfolio for Anupam Jena (PhD Candidate in Energy, EPFL LAMD) featuring editorial typography, research highlights, publications, and a first-page template preview.",
      year: 2026,
      client: "Personal Portfolio",
      liveUrl: "https://anupamjena.netlify.app/",
      published: true,
      featured: true,
      order: 3,
      categories: { connect: [{ id: catPortfolio.id }] },
      technologies: { connect: [{ id: techEditorial.id }] },
      media: {
        create: [
          { url: "https://anupamjena.netlify.app/assets/portrait.jpg", type: "IMAGE", order: 1 }
        ]
      }
    },
  });

  // --- CAPABILITIES (NODE GRAPH) ---
  console.log("Seeding capabilities...");
  
  const reactNode = await prisma.capabilityNode.upsert({
    where: { label: "React" },
    update: {},
    create: { label: "React", domain: "Frontend", size: 3, color: "#61dafb" }
  });

  const nextNode = await prisma.capabilityNode.upsert({
    where: { label: "Next.js" },
    update: {},
    create: { label: "Next.js", domain: "Frontend", size: 4, color: "#ffffff" }
  });

  const threeNode = await prisma.capabilityNode.upsert({
    where: { label: "Three.js" },
    update: {},
    create: { label: "Three.js", domain: "WebGL", size: 3, color: "#000000" }
  });

  const r3fNode = await prisma.capabilityNode.upsert({
    where: { label: "R3F" },
    update: {},
    create: { label: "R3F", domain: "WebGL", size: 4, color: "#ff4081" }
  });

  const nodejsNode = await prisma.capabilityNode.upsert({
    where: { label: "Node.js" },
    update: {},
    create: { label: "Node.js", domain: "Backend", size: 3, color: "#339933" }
  });

  const prismaNode = await prisma.capabilityNode.upsert({
    where: { label: "Prisma" },
    update: {},
    create: { label: "Prisma", domain: "Backend", size: 3, color: "#2d3748" }
  });

  // Seed Edges (React -> Next.js)
  await prisma.capabilityEdge.upsert({
    where: { sourceId_targetId: { sourceId: reactNode.id, targetId: nextNode.id } },
    update: {},
    create: { sourceId: reactNode.id, targetId: nextNode.id, weight: 2 }
  });

  // (Three.js -> R3F)
  await prisma.capabilityEdge.upsert({
    where: { sourceId_targetId: { sourceId: threeNode.id, targetId: r3fNode.id } },
    update: {},
    create: { sourceId: threeNode.id, targetId: r3fNode.id, weight: 2 }
  });

  // (React -> R3F)
  await prisma.capabilityEdge.upsert({
    where: { sourceId_targetId: { sourceId: reactNode.id, targetId: r3fNode.id } },
    update: {},
    create: { sourceId: reactNode.id, targetId: r3fNode.id, weight: 3 }
  });

  // (Node.js -> Prisma)
  await prisma.capabilityEdge.upsert({
    where: { sourceId_targetId: { sourceId: nodejsNode.id, targetId: prismaNode.id } },
    update: {},
    create: { sourceId: nodejsNode.id, targetId: prismaNode.id, weight: 2 }
  });

  // (Next.js -> Node.js)
  await prisma.capabilityEdge.upsert({
    where: { sourceId_targetId: { sourceId: nextNode.id, targetId: nodejsNode.id } },
    update: {},
    create: { sourceId: nextNode.id, targetId: nodejsNode.id, weight: 1 }
  });

  // --- PHASE 6: AUTHENTICATION ---
  console.log("Seeding admin...");
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (email && password && password.length >= 12) {
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.admin.upsert({
      where: { email },
      update: { passwordHash },
      create: { email, passwordHash, role: "MASTER" },
    });
  } else {
    console.warn("Admin not created: set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters).");
  }
  // Remove the old default account whose password was published in the repository
  if (email !== "admin@studio.com") {
    await prisma.admin.deleteMany({ where: { email: "admin@studio.com" } });
  }

  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
