"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { navigate, type NavType } from "@/lib/navigate";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string; type?: NavType };

/**
 * A next/link that navigates through navigate(), so the route change runs as
 * a view transition with a direction. Modified clicks (new tab, etc.) keep the
 * browser's default behaviour.
 */
export function TransitionLink({ href, type, onClick, ...rest }: Props) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href, type);
  };
  return <Link href={href} onClick={handle} {...rest} />;
}
