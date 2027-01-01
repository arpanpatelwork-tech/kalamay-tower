import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { usePathname } from "next/navigation";
import { Shell } from "@/components/Chrome";
import { ContactView } from "@/components/views/ContactView";
import { HomeView } from "@/components/views/HomeView";
import { PhilosophyView } from "@/components/views/PhilosophyView";
import { ProjectsView } from "@/components/views/ProjectsView";
import { ProjectView } from "@/components/views/ProjectView";
import { ServicesView } from "@/components/views/ServicesView";
import { StudioView } from "@/components/views/StudioView";
import { getProject } from "@/data/projects";
import "./fonts.css";
import "@/app/globals.css";

const pages: Record<string, () => React.ReactNode> = {
  "/": () => <HomeView />,
  "/projects": () => <ProjectsView />,
  "/studio": () => <StudioView />,
  "/services": () => <ServicesView />,
  "/philosophy": () => <PhilosophyView />,
  "/contact": () => <ContactView />,
};

function Page() {
  const pathname = usePathname();
  const project = getProject(pathname.split("/").pop()!);
  useEffect(() => {
    history.scrollRestoration = "manual";
    scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return project ? <ProjectView key={pathname} project={project} /> : <div key={pathname}>{pages[pathname]()}</div>;
}

createRoot(document.getElementById("root")!).render(
  <Shell>
    <Page />
  </Shell>,
);
