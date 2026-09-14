/** Shared navigation model used by the desktop header and the mobile drawer. */

/** Primary links, in priority order. `tablet` ones survive the condensed md layout. */
export const PRIMARY_LINKS = [
  { to: "/signature", label: "The Collection", tablet: true },
  { to: "/about", label: "About", tablet: false },
  { to: "/contact", label: "Contact", tablet: false },
] as const;

export const HELP_LINKS = [
  { to: "/about", label: "Our story" },
  { to: "/size-guide", label: "Size & fit" },
  { to: "/shipping", label: "Discreet delivery" },
  { to: "/returns", label: "Returns" },
  { to: "/contact", label: "Contact & FAQ" },
] as const;

/** Links only shown to a signed-in member. */
export const MEMBER_LINKS = [
  { to: "/member", label: "My profile" },
  { to: "/my-posts", label: "My posts" },
  { to: "/orders", label: "My orders" },
] as const;
