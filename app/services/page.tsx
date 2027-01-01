import type { Metadata } from "next";
import { ServicesView } from "@/components/views/ServicesView";

export const metadata: Metadata = { title: "Services", description: "Architecture, interiors, exteriors and furniture by Kalamay Design Studio." };

export default function Page() {
  return <ServicesView />;
}
