import {
  FileTextIcon,
  LayoutDashboardIcon,
  PackageIcon,
  TruckIcon,
  UsersIcon,
  WarehouseIcon,
} from "lucide-react";

/** `onPhone` items are in the bottom bar on phones, the others under More. */
export const NAV_ITEMS = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboardIcon },
  { title: "Trucks", href: "/trucks", icon: TruckIcon, onPhone: true },
  { title: "Chalans", href: "/chalans", icon: FileTextIcon, onPhone: true },
  { title: "Clients", href: "/clients", icon: UsersIcon, onPhone: true },
  { title: "Mokams", href: "/mokams", icon: WarehouseIcon },
  { title: "Products", href: "/products", icon: PackageIcon },
];
