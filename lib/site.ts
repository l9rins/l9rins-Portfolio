/**
 * Single source of truth for site identity, URLs and contact details.
 * Change SITE_URL here when a custom domain is added; metadata, sitemap,
 * robots and JSON-LD all read from it.
 */
export const SITE_URL = "https://l9rins-portfolio.vercel.app";

export const SITE = {
  name: "Mark Lorenz Barangan",
  shortName: "Mark Barangan",
  title: "Mark Lorenz Barangan - Cloud Security + Full-Stack Engineer",
  description:
    "Cloud security and full-stack engineer based in Cebu, building on AWS, Stellar, and AI/ML. Open to application and cloud security roles and contract work.",
  shortDescription:
    "Cloud security and full-stack engineer based in Cebu, building on AWS, Stellar, and AI/ML.",
  jobTitle: "Cloud Security + Full-Stack Engineer",
  email: "marklorenzbarangan@gmail.com",
  location: "Cebu, Philippines",
  github: "https://github.com/l9rins",
  githubUser: "l9rins",
  x: "https://x.com/realmarquee_dev",
  xHandle: "@realmarquee_dev",
  linkedin: "https://www.linkedin.com/in/l9rinsishere/",
  resume: "/Barangan_Resume.pdf",
} as const;
