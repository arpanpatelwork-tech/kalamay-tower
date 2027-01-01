import { toHash } from "./navigation";

export default function Link({ href, scroll: _, ...rest }: React.ComponentProps<"a"> & { href: string; scroll?: boolean }) {
  return <a href={toHash(href)} {...rest} />;
}
