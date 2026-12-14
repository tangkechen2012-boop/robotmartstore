// Buying-guide content. AI-drafted starting copy — review and replace specifics before treating as authoritative.
// Each guide renders via BuyingGuidePage. Add new entries by appending to BUYING_GUIDES.

export interface GuideSection {
  heading: string;
  body: string[]; // paragraphs
  bullets?: string[];
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface BuyingGuide {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: "Humanoid" | "Quadruped" | "Robotic Arm" | "General";
  readingMinutes: number;
  intro: string;
  tldr: string[];
  sections: GuideSection[];
  faqs: GuideFaq[];
  relatedCollection?: { label: string; href: string };
}

export const BUYING_GUIDES: BuyingGuide[] = [
  {
    slug: "how-to-choose-a-humanoid-robot",
    title: "How to Choose a Humanoid Robot for Research & Education",
    metaTitle: "How to Choose a Humanoid Robot — Buyer's Guide 2026",
    metaDescription:
      "Compare humanoid robot platforms by payload, DOF, SDK, locomotion, sensors, and budget. A practical procurement guide for labs, universities, and integrators.",
    category: "Humanoid",
    readingMinutes: 8,
    intro:
      "Choosing a humanoid robot is rarely about the spec sheet alone. The right platform depends on your research question, your team's software stack, and the operating envelope (indoor lab, demo floor, outdoor pilot). This guide walks through the decisions that matter and the questions to ask before issuing a purchase order.",
    tldr: [
      "Define the research goal first — locomotion, manipulation, HRI, or whole-body control all favor different platforms.",
      "Match SDK and OS support to your team. ROS 2 + Python coverage shortens ramp-up dramatically.",
      "Budget the full system: spare battery, charging dock, safety hardware, and training.",
      "Plan logistics early, including lithium battery shipping requirements.",
    ],
    sections: [
      {
        heading: "1. Start with the research question",
        body: [
          "Humanoid platforms specialize. A robot tuned for dynamic bipedal locomotion (e.g. Unitree G1, Booster T1) is not the best choice for tabletop manipulation studies, and vice versa. Write down the experimental task in one sentence before comparing brands.",
        ],
        bullets: [
          "Locomotion research → prioritize joint torque, control-loop frequency, and access to low-level motor APIs.",
          "Manipulation / teleop → prioritize arm DOF, end-effector options, and stereo / wrist camera availability.",
          "Human–robot interaction → prioritize quiet actuators, expressive head, and microphone / speaker quality.",
        ],
      },
      {
        heading: "2. Specifications that actually matter",
        body: [
          "Marketing pages emphasize height and weight, but the decision usually comes down to four numbers: total degrees of freedom, peak joint torque, battery runtime under load, and control-loop latency. Ask the vendor for measured values, not theoretical maxima.",
        ],
        bullets: [
          "Degrees of freedom (DOF): confirm the count your study needs against the manufacturer's documentation.",
          "Battery runtime: check the manufacturer's documented runtime and whether a swappable spare is available.",
          "IP rating: confirm the documented rating before any outdoor pilot.",
          "SDK: confirm documented ROS 2 support, Python bindings, and low-level motor interface access.",
        ],
      },
      {
        heading: "3. Total cost of ownership",
        body: [
          "Headline price covers the robot only. Budget separately for accessories, safety hardware, and the first year of operation. Check the exact manufacturer's documentation for the model you are considering.",
        ],
        bullets: [
          "Spare battery and charger: check the listed accessory prices for your model.",
          "Safety harness, gantry, or fall-arrest hardware for biped testing.",
          "Onboarding and training time, factored into the project timeline.",
        ],
      },
      {
        heading: "4. Logistics and lead time",
        body: [
          "Humanoid robots ship as dangerous goods because of their lithium batteries (UN3481). This affects carrier choice, packaging, and shipping documentation. Each unit is re-inspected before shipping. Estimated arrival is about 30 days.",
        ],
      },
    ],
    faqs: [
      {
        q: "How do I compare humanoid robot prices?",
        a: "Compare the listed prices on our product pages, and check the exact manufacturer's documentation to confirm what each edition includes.",
      },
      {
        q: "Do humanoid robots support ROS 2?",
        a: "Most current research platforms ship a ROS 2 bridge (Humble or Jazzy). Confirm whether low-level motor control is exposed or only high-level pose commands.",
      },
      {
        q: "Can I run my own policies on the robot?",
        a: "Yes on EDU-grade and developer-tier robots. Consumer-tier robots usually restrict low-level control. Verify SDK scope before purchase.",
      },
      {
        q: "How long does shipping take?",
        a: "Each unit is re-inspected before shipping. Estimated arrival is about 30 days.",
      },
    ],
    relatedCollection: { label: "Browse humanoid robots", href: "/products/humanoid-robots" },
  },
  {
    slug: "quadruped-robot-buyers-guide",
    title: "Quadruped Robot Buyer's Guide: Payload, IP Rating, and SDK",
    metaTitle: "Quadruped Robot Buyer's Guide — Payload, IP, SDK | RobotMart",
    metaDescription:
      "Pick the right quadruped robot: payload capacity, IP rating, terrain handling, runtime, and ROS 2 support. Decision checklist for inspection, research, and security teams.",
    category: "Quadruped",
    readingMinutes: 7,
    intro:
      "Quadruped robots have moved from research curiosities to deployable inspection tools. The selection criteria differ sharply between an EDU lab and a substation inspection contractor. This guide focuses on the practical specs that decide whether a platform survives its first six months on the job.",
    tldr: [
      "Payload, IP rating, and runtime are the three specs that decide deployability.",
      "EDU and Industrial variants of the same robot differ in SDK access — pick the right SKU.",
      "Sensor payloads (LiDAR, thermal, gas) are usually integrator-installed, not stock.",
      "Plan for a docking station and at least one spare battery from day one.",
    ],
    sections: [
      {
        heading: "Payload and chassis class",
        body: [
          "Quadrupeds differ widely in payload capacity. The right class depends on the sensor stack you'll mount, not the brand. Check the exact manufacturer's documentation for the model you are considering.",
        ],
      },
      {
        heading: "IP rating and operating envelope",
        body: [
          "Outdoor deployments need a suitable ingress protection rating. Verify the joint, body, and connector ratings separately in the exact manufacturer's documentation.",
        ],
      },
      {
        heading: "SDK and autonomy stack",
        body: [
          "Most platforms expose a velocity / pose control API out of the box. Autonomy (waypoint navigation, return-to-dock, missions) is often a paid add-on or a separate integration. Confirm what's bundled before estimating project timeline.",
        ],
        bullets: [
          "Velocity / pose API: confirm in the manufacturer's documentation.",
          "ROS 2 bridge: confirm which editions include it.",
          "Mission autonomy / fleet manager: confirm whether it is included or sold separately.",
        ],
      },
      {
        heading: "Battery, charging, and dock",
        body: [
          "Plan runtime against your shift length using the manufacturer's documented figures. Check how many batteries are included, and plan for a spare battery and charger for sustained deployment.",
        ],
      },
    ],
    faqs: [
      {
        q: "Which quadruped is best for substation inspection?",
        a: "Look for a suitable ingress protection rating, thermal and visible-light payload options, docking, and mission planning support. Check the exact manufacturer's documentation for the model you are considering.",
      },
      {
        q: "Do I need a separate computer for autonomy?",
        a: "Most platforms ship an onboard compute module sufficient for navigation. Custom perception pipelines (e.g. defect detection) usually require an additional NVIDIA Jetson or equivalent.",
      },
    ],
    relatedCollection: { label: "Browse quadruped robots", href: "/products/quadruped-robots" },
  },
];

export const getGuide = (slug: string) => BUYING_GUIDES.find((g) => g.slug === slug);
