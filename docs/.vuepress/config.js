module.exports = {
  title: "Real World Testing with Cypress Docs",
  description:
    "Documentation for the Real World Testing with Cypress Next.js app",
  themeConfig: {
    nav: [
      { text: "Home", link: "/" },
      {
        text: "GitHub Repo",
        link: "https://github.com/cypress-io/cypress-realworld-testing",
      },
    ],
    sidebar: [
      {
        title: "Directory Structure",
        path: "/directory-structure/",
      },
      {
        title: "Pages",
        path: "/pages/",
      },
      {
        title: "Machines",
        path: "/machines/",
      },
      {
        title: "Scripts",
        path: "/scripts/",
      },
      {
        title: "Utils",
        path: "/utils/",
      },
      {
        title: "Writing for People and Agents",
        path: "/agents/",
      },
      {
        title: "Questions to Ask AI Assistants",
        path: "/agents/questions",
      },
    ],
  },
  markdown: {
    lineNumbers: true,
  },
}
