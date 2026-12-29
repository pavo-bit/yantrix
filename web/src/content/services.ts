export type ServiceSlug = "erp" | "websites" | "software";

export interface ServiceItem {
  slug: ServiceSlug;
  index: string;
  title: string;
  shortTitle: string;
  summary: string;
  outcomes: string[];
  deliverables: string[];
  href: string;
  enquiryHref: string;
  startingNote: string;
}

export const services: ServiceItem[] = [
  {
    slug: "erp",
    index: "01",
    title: "ERP Systems",
    shortTitle: "ERP",
    summary:
      "Replace scattered spreadsheets and disconnected tools with one system built around your inventory, billing, procurement and approvals.",
    outcomes: [
      "Real-time stock, purchase and order visibility across branches",
      "Role-based approvals, GST-ready invoicing and audit logs",
      "Staff onboarding, data migration and post-launch support",
    ],
    deliverables: [
      "Inventory & Warehouse",
      "Procurement & Vendors",
      "Sales & GST Billing",
      "Accounts & Approvals",
    ],
    href: "/erp",
    enquiryHref: "/contact?service=erp",
    startingNote: "Scoped by module count and team size",
  },
  {
    slug: "websites",
    index: "02",
    title: "Business Websites",
    shortTitle: "Websites",
    summary:
      "Fast, credible websites that explain what you do in seconds, work cleanly on mid-range phones and turn visitors into enquiries.",
    outcomes: [
      "Clear positioning and structured pages for every service",
      "Accessible forms, WhatsApp routing and fast mobile load times",
      "Clean technical SEO, metadata and analytics ready at launch",
    ],
    deliverables: [
      "Company & B2B Sites",
      "Product & Service Catalogues",
      "Enquiry & Lead Capture",
      "Performance & SEO Setup",
    ],
    href: "/websites",
    enquiryHref: "/contact?service=websites",
    startingNote: "Typically 3 to 6 weeks from kickoff to launch",
  },
  {
    slug: "software",
    index: "03",
    title: "Custom Software",
    shortTitle: "Custom Software",
    summary:
      "Tailored web applications, client portals and internal tools when off-the-shelf software forces your team into workarounds.",
    outcomes: [
      "Workflows shaped around your exact operations and rules",
      "Clean APIs, database design and integrations with existing tools",
      "Maintainable codebase with documentation and handover",
    ],
    deliverables: [
      "Client & Vendor Portals",
      "Internal Operations Tools",
      "API & System Integrations",
      "Workflow Automation",
    ],
    href: "/software",
    enquiryHref: "/contact?service=software",
    startingNote: "Built in milestone sprints with weekly demos",
  },
];
