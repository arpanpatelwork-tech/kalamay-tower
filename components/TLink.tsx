"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type Props = Omit<React.ComponentProps<typeof Link>, "href"> & { href: string };

/** A link that lets the words leave first; the tower then flies to the next page. */
export function TLink({ href, onClick, ...rest }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <Link
      href={href}
      scroll
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        if (href === pathname) return;
        e.preventDefault();
        document.documentElement.classList.add("leaving");
        setTimeout(() => router.push(href), 200);
      }}
      {...rest}
    />
  );
}
