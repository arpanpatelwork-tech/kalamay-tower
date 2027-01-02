import type { Metadata } from "next";
import { ProjectsView } from "@/components/views/ProjectsView";

export const metadata: Metadata = { title: "Projects", description: "Homes, an office and furniture by Kalamay Design Studio, with photographs from site." };

export default function Page() {
  return <ProjectsView />;
}
