import { Link, NavLink, useLocation } from "react-router"
import {
  Book,
  ChartLine,
  Ellipsis,
  House,
  KeyRound,
  List,
  type LucideIcon,
  Plus,
  RefreshCw,
} from "lucide-react"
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Logo } from "@/components/layout/logo"
import { formatRelativeTime } from "@/lib/format"

type SidebarLink = {
  label: string
  to: string
  icon: LucideIcon
}

const SIDEBAR_LINKS: SidebarLink[] = [
  { label: "Przegląd", to: "/", icon: House },
  { label: "Transakcje", to: "/transakcje", icon: List },
  { label: "Statystyki", to: "/statystyki", icon: ChartLine },
  { label: "Dziennik", to: "/dziennik", icon: Book },
  { label: "Konta giełdowe", to: "/konta-gieldowe", icon: KeyRound },
]

const LAST_SYNC_AT = new Date(Date.now() - 2 * 60_000)
const USER = { name: "Max", initials: "MT" }

const TWO_LINE_TEXT_CLASS =
  "grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden"

export function AppSidebar() {
  const { pathname } = useLocation()
  const lastSyncLabel = formatRelativeTime(LAST_SYNC_AT)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link to="/" />}
              className="group/logo [&_svg]:size-7"
            >
              <Logo />
              <span className="text-base font-semibold">Tradelog</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Dodaj notatkę"
              className="justify-center rounded-full bg-brand font-medium text-on-brand hover:bg-brand-hover hover:text-on-brand active:bg-brand-hover active:text-on-brand"
            >
              <Plus />
              <span>Dodaj notatkę</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {SIDEBAR_LINKS.map((link) => (
              <SidebarMenuItem key={link.to}>
                <SidebarMenuButton
                  render={<NavLink to={link.to} />}
                  isActive={pathname === link.to}
                  tooltip={link.label}
                  className="[&_svg]:size-4.5"
                >
                  <link.icon />
                  <span>{link.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={`Zsynchronizowano ${lastSyncLabel}`}
              className="rounded-card bg-muted group-data-[collapsible=icon]:justify-center"
            >
              <RefreshCw className="text-muted-foreground" />
              <span className={TWO_LINE_TEXT_CLASS}>
                <span className="truncate font-medium">Zsynchronizowano</span>
                <time
                  dateTime={LAST_SYNC_AT.toISOString()}
                  className="truncate text-xs text-muted-foreground"
                >
                  {lastSyncLabel}
                </time>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="Ustawienia profilu">
              <Avatar>
                <AvatarFallback className="bg-brand-soft font-medium text-brand">
                  {USER.initials}
                </AvatarFallback>
              </Avatar>
              <span className={TWO_LINE_TEXT_CLASS}>
                <span className="truncate font-medium">{USER.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  Ustawienia profilu
                </span>
              </span>
              <Ellipsis className="ml-auto text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
