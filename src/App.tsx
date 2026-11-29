import Navbar from "./components/Navbar";
import CustomCursor from "./components/CustomCursor";
import Intro from "./components/Intro";
import ScrollProgress from "./components/ScrollProgress";
import Hero from "./components/Hero";
import About from "./components/About";
import TechStack from "./components/TechStack";
import Projects from "./components/Projects";
import Experience from "./components/Experience";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import { lazy, Suspense } from "react";

// three.js is already split into its own chunk for the hero; load it lazily here too
const GalaxyBackground = lazy(() => import("./components/GalaxyBackground"));

export default function App() {
  return (
    <div id="top" className="relative isolate min-h-screen text-foreground">
      <Suspense fallback={null}>
        <GalaxyBackground />
      </Suspense>
      <Intro />
      <ScrollProgress />
      <CustomCursor />
      <Navbar />
      <main>
        <Hero />
        <About />
        <TechStack />
        <Projects />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
