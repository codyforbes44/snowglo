/** Shared, purchase-first navigation model used throughout the storefront. */

/** Primary desktop links, in purchase order. */
export const PRIMARY_LINKS = [
  { to: "/signature", label: "Shop", tablet: true },
  { to: "/stylist", label: "Stylist", tablet: true },
  { to: "/size-guide", label: "Size & fit", tablet: true },
  { to: "/about", label: "Our story", tablet: false },
] as const;

export const HELP_LINKS = [
  { to: "/size-guide", label: "Size & fit" },
  { to: "/shipping", label: "Discreet delivery" },
  { to: "/returns", label: "Returns" },
  { to: "/contact", label: "Contact" },
] as const;

export const SNOWGLO_LINKS = [
  { to: "/about", label: "Our story" },
  { to: "/community", label: "Cuddle House" },
] as const;

/** Links only shown to a signed-in member. */
export const MEMBER_LINKS = [
  { to: "/orders", label: "My orders" },
  { to: "/member", label: "My account" },
  { to: "/my-posts", label: "My posts" },
] as const;
