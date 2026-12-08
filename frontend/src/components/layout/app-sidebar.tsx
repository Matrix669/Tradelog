import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Logo } from "@/components/layout/logo"
import { Link, NavLink, useLocation } from "react-router"
import {
  Book,
  ChartLine,
  House,
  KeyRound,
  List,
  type LucideIcon,
} from "lucide-react"

type SidebarLink = {
  label: string
  to: string
  icon: LucideIcon
}
const SIDEBAR_LINKS: SidebarLink[] = [
  {
    label: "Przegląd",
    to: "/",
    icon: House,
  },
  {
    label: "Transakcje",
    to: "/transakcje",
    icon: List,
  },
  {
    label: "Statystyki",
    to: "/statystyki",
    icon: ChartLine,
  },
  {
    label: "Dziennik",
    to: "/dziennik",
    icon: Book,
  },
  {
    label: "Konta giełdowe",
    to: "/konta-gieldowe",
    icon: KeyRound,
  },
]

export function AppSidebar() {
  const pathname = useLocation().pathname

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link to={"/"}>
          <Logo />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                className="rounded-full bg-brand"
                tooltip="Dodaj notatkę"
              >
                Dodaj notatkę
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            {SIDEBAR_LINKS.map((link) => (
              <SidebarMenuItem key={link.to}>
                <SidebarMenuButton
                  render={<NavLink to={link.to} />}
                  isActive={pathname === link.to}
                  tooltip={link.label}
                >
                  {<link.icon />}
                  {link.label}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter></SidebarFooter>
    </Sidebar>
  )
}
