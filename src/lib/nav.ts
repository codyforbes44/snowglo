/** Shared navigation model used by the desktop header and the mobile drawer. */

export type NavLink = { to: string; label: string };

/** Primary links, in priority order. `tablet` ones survive the condensed md layout. */
export const PRIMARY_LINKS: (NavLink & { tablet?: boolean })[] = [
  { to: "/signature", label: "The Collection", tablet: true },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export const HELP_LINKS: NavLink[] = [
  { to: "/about", label: "Our story" },
  { to: "/size-guide", label: "Size & fit" },
  { to: "/shipping", label: "Discreet delivery" },
  { to: "/returns", label: "Returns" },
  { to: "/contact", label: "Contact & FAQ" },
];

/** Links only shown to a signed-in member. */
export const MEMBER_LINKS: NavLink[] = [
  { to: "/member", label: "My profile" },
  { to: "/my-posts", label: "My posts" },
  { to: "/orders", label: "My orders" },
];
