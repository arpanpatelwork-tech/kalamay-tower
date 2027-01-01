import type { Metadata } from "next";
import { StudioView } from "@/components/views/StudioView";

export const metadata: Metadata = { title: "Studio", description: "The people, the address and the thinking behind Kalamay Design Studio in Palanpur, Gujarat." };

export default function Page() {
  return <StudioView />;
}
