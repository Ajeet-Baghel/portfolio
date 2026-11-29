/**
 * Featured projects. `featured` cards span wider in the bento grid.
 */

export interface Project {
  title: string;
  description: string;
  tags: string[];
  repo?: string;
  live?: string;
  featured?: boolean;
}

const gh = (repo: string) => `https://github.com/Ajeet-Baghel/${repo}`;

export const projects: Project[] = [
  {
    title: "Enterprise Knowledge Assistant (RAG)",
    description:
      "Full-stack RAG assistant — upload PDFs and ask questions answered from the document content. A PDFBox + Gemini embeddings + pgvector pipeline powers semantic search, with Spring AI handling context retrieval and grounded response generation.",
    tags: ["Spring Boot", "Spring AI", "Gemini", "PostgreSQL", "pgvector", "React"],
    repo: gh("knowledge-assistant"),
    live: "https://knowledge-assistant-nine.vercel.app",
    featured: true,
  },
  {
    title: "AI Travel Planner",
    description:
      "Generates personalized day-wise itineraries from destination, budget, interests and trip duration. Groq-powered plans and hotel recommendations, with JWT authentication.",
    tags: ["Next.js", "Node.js", "MongoDB", "Groq API", "JWT"],
    repo: gh("ai-travel-planner"),
    live: "https://ai-travel-planner-ten-rose.vercel.app",
  },
  {
    title: "Microservices Notification System",
    description:
      "Event-driven notification microservices with NATS JetStream, Keycloak auth and a transactional outbox for reliable delivery. Containerized with Docker.",
    tags: ["Spring Boot", "NATS JetStream", "Keycloak", "PostgreSQL", "Docker"],
    repo: gh("microservices-notification-system"),
  },
  {
    title: "E-Commerce Web Application",
    description:
      "Product listing, shopping cart and order management built from reusable React components and RESTful APIs, with MongoDB collections for users, products and orders.",
    tags: ["React", "Node.js", "Express", "MongoDB"],
    repo: gh("e-commerce-frontend"),
  },
  {
    title: "RuntimeError",
    description:
      "AI-powered full-stack web app built at APL Gwalior — integrates real-time APIs and Gemini AI for smart, interactive features.",
    tags: ["React", "Node.js", "MongoDB", "Gemini"],
    repo: gh("APL_GWALIOR_RUNtimeError"),
    live: "https://apl-gwalior-ru-ntime-error.vercel.app",
  },
  {
    title: "Weather Dashboard",
    description:
      "Multi-user weather dashboard — register, add and manage cities, see real-time weather for each, and pin favourites.",
    tags: ["React", "REST APIs", "Auth"],
    repo: gh("weather-dashboard-app-frontend"),
    live: "https://weather-dashboard-app-frontend.vercel.app",
  },
];
