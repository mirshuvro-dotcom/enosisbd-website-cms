import type { HomepageReviewSection, QuickStartCopy } from '@enosis/ui'

const clutch = 'https://clutch.co/profile/enosis-solutions'

// Copy from the owner's quick-start mockup, matched to the service inventory IDs.
export const quickStartDraftCards = [
  {
    sourceId: 'SVC-01',
    title: 'AI Readiness Assessment',
    description: 'Identify where AI could help and assess whether your systems and data are ready.',
    deliverable: 'AI readiness and opportunity roadmap',
    icon: 'readiness',
  },
  {
    sourceId: 'SVC-02',
    title: 'AI Proof of Concept (PoC) Development',
    description: 'Test an AI use case for technical feasibility before investing in full-scale development.',
    deliverable: 'Working proof of concept',
    icon: 'prototype',
  },
  {
    sourceId: 'SVC-03',
    title: 'Software Code Audit',
    description: 'Identify code quality issues, technical debt and maintainability risks.',
    deliverable: 'Prioritized findings and recommendations',
    icon: 'code',
  },
  {
    sourceId: 'SVC-04',
    title: 'Software Architecture Review',
    description: 'Evaluate architecture decisions, scalability and system design risks.',
    deliverable: 'Architecture improvement recommendations',
    icon: 'architecture',
  },
  {
    sourceId: 'SVC-05',
    title: 'Software QA Audit',
    description: 'Assess testing practices, coverage gaps and risks to release quality.',
    deliverable: 'QA improvement roadmap',
    icon: 'quality',
  },
  {
    sourceId: 'SVC-07',
    title: 'Cloud Cost Optimization Assessment',
    description: 'Identify unnecessary cloud spending and infrastructure optimization opportunities.',
    deliverable: 'Cost optimization recommendations',
    icon: 'cloud',
  },
] satisfies readonly (QuickStartCopy & { sourceId: string })[]

// This material belongs to the authenticated design review. Publication uses the approved CMS blocks.
export const homepageReviewSections: readonly HomepageReviewSection[] = [
  {
    anchor: 'trust',
    before: 'about',
    facts: [
      { value: '20+', label: 'Years in production' },
      { value: '350+', label: 'Engineers, full stack' },
      { value: '450+', label: 'Systems delivered' },
      { value: '150+', label: 'Long-term clients' },
    ],
  },
  {
    anchor: 'work',
    before: 'ai',
    heading: 'Engineering Solutions for Real-World Challenges',
    note: 'Explore how software engineering addresses complex technical challenges across industries.',
    cards: [
      {
        category: 'Energy & Utilities',
        title: 'Connected Energy Management',
        text: 'Software for monitoring connected equipment and improving operational visibility.',
        image: 'case-energy',
        alt: 'Energy monitoring dashboard in a control room',
      },
      {
        category: 'Industrial Engineering',
        title: 'Engineering Simulation',
        text: 'Specialized applications supporting complex engineering analysis and simulation workflows.',
        image: 'case-simulation',
        alt: 'Engineering workstation showing a turbine simulation',
      },
      {
        category: 'Healthcare',
        title: 'Healthcare Software',
        text: 'Software supporting clinical workflows and day-to-day healthcare operations.',
        image: 'case-healthcare',
        alt: 'Software interface in a dental clinic setting',
      },
    ],
    link: {
      label: 'Explore Our Work',
      href: 'https://enosisoutsourcing.com/profile/enosis-solutions/projects',
    },
  },
  {
    anchor: 'industries',
    before: 'quick-start',
    heading: 'Industry Experience That Goes Beyond Technology',
    note: 'Industry topics proposed in the brief. Follow the linked CMS pages available for review.',
    cards: [
      {
        title: 'Energy & Natural Resources',
        text: 'Monitoring and operations',
        image: 'industry-energy',
        alt: 'Solar farm and monitoring equipment',
      },
      {
        title: 'Healthcare & Dental Technology',
        text: 'Clinical and practice applications',
        image: 'industry-health',
        alt: 'Digital equipment in a dental clinic',
        target: 'healthcare',
      },
      {
        title: 'Scientific & Lab Instruments',
        text: 'Instrument software and data',
        image: 'industry-science',
        alt: 'Analytical instruments in a laboratory',
      },
      {
        title: 'Field Operations & Logistics',
        text: 'Workflows and asset management',
        image: 'industry-logistics',
        alt: 'Worker scanning items in a distribution warehouse',
      },
      {
        title: 'Retail & E-Commerce',
        text: 'Digital commerce and fulfillment',
        image: 'industry-retail',
        alt: 'E-commerce fulfillment workspace with packaged goods',
      },
      {
        title: 'Real Estate & PropTech',
        text: 'Property and operations platforms',
        image: 'industry-real-estate',
        alt: 'Commercial office buildings',
      },
      {
        title: 'Education & E-Learning',
        text: 'Digital learning experiences',
        image: 'industry-education',
        alt: 'Laptop showing a digital learning application',
      },
      {
        title: 'IoT & Connected Products',
        text: 'Device integration and embedded software',
        image: 'industry-iot',
        alt: 'Connected sensors and electronics on a workbench',
        target: 'connected-devices',
      },
    ],
    link: { label: 'Explore all industries', target: 'industries' },
  },
  {
    anchor: 'recognition',
    before: 'insights',
    heading: 'Trusted by Clients. Recognized by the Industry.',
    facts: [{ value: '4.8 / 5', label: 'Based on 31 verified reviews on Clutch' }],
    note: 'Client quotes, logos and award artwork are pending editorial approval.',
    link: { label: 'Read verified client reviews', href: clutch },
  },
  {
    anchor: 'insights',
    before: 'faq',
    heading: 'Engineering Insights for Technology Leaders',
    note: 'Proposed topics for the Insights collection.',
    cards: [
      {
        title: 'When should you conduct a software code audit?',
        text: 'Technical article',
        image: 'insight-code-audit',
        alt: 'Engineers reviewing code on a workstation',
      },
      {
        title: 'AI readiness checklist for technology leaders',
        text: 'Guide and checklist',
        image: 'insight-ai-readiness',
        alt: 'Planning notebook and laptop on a desk',
      },
      {
        title: 'Dedicated teams vs. staff augmentation',
        text: 'Engagement guide',
        image: 'insight-teams',
        alt: 'Illustrative team discussing a project roadmap',
      },
    ],
    link: { label: 'Browse the blog', target: 'blog' },
  },
  {
    anchor: 'faq',
    before: 'contact',
    heading: 'Frequently Asked Questions',
    questions: [
      {
        question: 'What does Enosis Solutions do?',
        answer:
          'Enosis offers software and product engineering, AI integration, quality assurance, cloud engineering and dedicated engineering teams.',
      },
      {
        question: 'Where is Enosis Solutions located?',
        answer: 'Enosis Solutions is headquartered in Dhaka, Bangladesh.',
      },
      {
        question: 'Can Enosis work with an existing software product?',
        answer:
          'Yes. We can help with feature development, maintenance, modernization, testing and technical improvements.',
      },
      {
        question: 'How does Enosis use AI in software development?',
        answer:
          'Where appropriate, AI can support analysis, coding, testing and documentation. Engineers review technical decisions, code quality and release readiness.',
      },
      {
        question: 'Can I start with a small engineering engagement?',
        answer:
          'Discuss a focused assessment, software audit or proof of concept to evaluate a specific opportunity or risk.',
      },
      {
        question: 'Does Enosis provide dedicated software development teams?',
        answer: 'Dedicated teams are an engagement option for product work that needs ongoing engineering capacity.',
      },
      {
        question: 'How much does it cost to work with Enosis?',
        answer: 'The estimate depends on scope, complexity, required expertise and the engagement model.',
      },
      {
        question: 'How do I get started with Enosis?',
        answer: 'Use Discuss Your Project to share your goals and the engineering decisions you need to make.',
      },
    ],
  },
]

export const homepageReviewAssets = new Map(
  homepageReviewSections.flatMap((section) =>
    (section.cards ?? []).flatMap(({ image }) =>
      [480, 960].map((width) => {
        const name = `${image}-${String(width)}.webp`
        return [name, [`homepage-assets/review/${name}`, 'image/webp']] as const
      }),
    ),
  ),
)
