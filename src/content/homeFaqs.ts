/** Homepage FAQ: one source for the visible accordion and the FAQPage structured data. */
export const HOME_FAQS: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: "What types of robotics systems does RobotMart provide?",
    a: "RobotMart offers humanoid robots, quadruped robots, industrial robotic arms, mobile robotics platforms (AMR/AGV), and AI-powered vision systems. We support both hardware sourcing and system-level integration.",
  },
  {
    q: "Do you provide system integration services?",
    a: "Yes. In addition to supplying robotics hardware, we provide engineering consultation, system integration, AI deployment, and on-site commissioning support depending on project requirements.",
  },
  {
    q: "Can systems be customized for specific applications?",
    a: "Most robotics platforms can be adapted or customized based on payload requirements, software integration, environmental constraints, and industry-specific deployment needs.",
  },
  {
    q: "Do you support enterprise and research institutions?",
    a: "Yes. RobotMart supports purchases for enterprise teams, universities, and research laboratories. Contact us to discuss your requirements.",
  },
  {
    q: "What kind of technical support is available?",
    a: "We provide remote technical support, integration guidance, documentation, and long-term service assistance. On-site support may be arranged depending on project scope.",
  },
  {
    q: "Do you offer OEM or ODM collaboration?",
    a: "Yes. For selected products and projects, OEM and ODM collaboration is available upon request.",
  },
  {
    q: "How can I start a project discussion?",
    a: "You can submit an inquiry through the Contact page to discuss system requirements and deployment planning.",
  },
];

export const homeFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};
