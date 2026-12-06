/** The admin sections, shared by the desktop sidebar and the phone bottom bar. */
export const adminNav = [
  { href: "/admin", label: "Overview", short: "Home" },
  { href: "/admin/bookings", label: "Bookings", short: "Bookings" },
  { href: "/admin/clients", label: "Clients", short: "Clients" },
  { href: "/admin/availability", label: "Hours & time off", short: "Hours" },
  { href: "/admin/payments", label: "Payments", short: "Payments" },
];

export function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}
