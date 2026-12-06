/** The admin sections. The desktop sidebar shows them all. */
export const adminNav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/availability", label: "Hours & time off" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/services", label: "Services & prices" },
  { href: "/admin/results", label: "Client results" },
];

/** The phone bottom bar has room for 5 tabs: the daily ones, plus "More" for the rest. */
export const mobileNav = [
  { href: "/admin", label: "Home" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/availability", label: "Hours" },
  { href: "/admin/more", label: "More" },
];

const underMore = ["/admin/more", "/admin/payments", "/admin/services", "/admin/results"];

export function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  if (href === "/admin/more") return underMore.some((path) => pathname.startsWith(path));
  return pathname.startsWith(href);
}
