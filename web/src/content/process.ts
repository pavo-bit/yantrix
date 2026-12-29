export interface ProcessStep {
  step: string;
  title: string;
  description: string;
  detail: string;
}

export const processSteps: ProcessStep[] = [
  {
    step: "01",
    title: "First Conversation",
    description:
      "We map how your team works today, where time or data is being lost, and what needs to change first.",
    detail: "30-minute discovery call",
  },
  {
    step: "02",
    title: "Scope & Architecture",
    description:
      "You receive a plain-English specification covering screens, data flow, timeline, and a clear cost estimate in INR.",
    detail: "Fixed scope before build",
  },
  {
    step: "03",
    title: "Build & Weekly Demos",
    description:
      "We ship working software in weekly increments so your team can test real flows early instead of waiting until launch.",
    detail: "Weekly staging review",
  },
  {
    step: "04",
    title: "Launch, Training & Support",
    description:
      "Data migration, team training, production monitoring and ongoing support so the system sticks after day one.",
    detail: "Handover & support SLA",
  },
];

export const trustPillars = [
  {
    title: "Built for how you actually operate",
    description:
      "We design around your approvals, pricing rules and reporting needs rather than forcing generic templates.",
  },
  {
    title: "Direct access to the engineers building it",
    description:
      "No layers of account managers. You speak directly with the people designing and writing your system.",
  },
  {
    title: "Fast on real networks and mid-range phones",
    description:
      "Static pages, clean HTML and restrained motion ensure your site and tools stay responsive anywhere.",
  },
];
