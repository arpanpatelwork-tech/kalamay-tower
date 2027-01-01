import { TLink } from "@/components/TLink";

export default function NotFound() {
  return (
    <div className="missing">
      <h1>No room here</h1>
      <p>This page does not exist, or it has moved.</p>
      <TLink href="/projects" className="pill">
        See the projects
      </TLink>
    </div>
  );
}
