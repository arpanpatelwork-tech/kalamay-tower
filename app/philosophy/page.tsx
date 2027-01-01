import type { Metadata } from "next";
import { PhilosophyView } from "@/components/views/PhilosophyView";

export const metadata: Metadata = { title: "Philosophy", description: "Form, function, material, light, space and detail. The six principles of Kalamay Design Studio." };

export default function Page() {
  return <PhilosophyView />;
}
