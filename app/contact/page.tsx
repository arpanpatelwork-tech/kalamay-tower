import type { Metadata } from "next";
import { ContactView } from "@/components/views/ContactView";

export const metadata: Metadata = { title: "Contact", description: "Call, write to or visit Kalamay Design Studio at Shiv Plaza, Palanpur." };

export default function Page() {
  return <ContactView />;
}
