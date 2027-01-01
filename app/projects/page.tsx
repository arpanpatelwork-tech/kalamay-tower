import type { Metadata } from "next";
import { ProjectsView } from "@/components/views/ProjectsView";

export const metadata: Metadata = { title: "Projects", description: "Residences, an office and furniture by Kalamay Design Studio, in 70 renders." };

export default function Page() {
  return <ProjectsView />;
}
