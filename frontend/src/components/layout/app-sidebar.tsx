import { Link, NavLink, useLocation } from "react-router"
import {
  Book,
  ChartLine,
  Ellipsis,
  House,
  KeyRound,
  List,
  type LucideIcon,
  PenLine,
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

// Padding sekcji: 16 px po rozwinięciu. Zwinięty pasek ma 48 px, a przycisk 32 px,
// więc wtedy zostaje tylko 8 px z każdej strony.
const SECTION_PADDING_CLASS = "p-4 group-data-[collapsible=icon]:p-2"

// Treść przycisku w dwóch liniach, chowana w zwiniętym sidebarze.
const TWO_LINE_TEXT_CLASS =
  "grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden"

export function AppSidebar() {
  const { pathname } = useLocation()
  const lastSyncLabel = formatRelativeTime(LAST_SYNC_AT)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className={SECTION_PADDING_CLASS}>
        <SidebarMenu className="gap-3">
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link to="/" />}
              className="group/logo rounded-field [&_svg]:size-7"
            >
              <Logo />
              <span className="text-base font-semibold">Tradelog</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Dodaj notatkę"
              className="h-10 justify-center rounded-full bg-brand px-4 text-body-strong text-on-brand hover:bg-brand-hover hover:text-on-brand active:bg-brand-hover active:text-on-brand"
            >
              <PenLine />
              <span className="group-data-[collapsible=icon]:hidden">
                Dodaj notatkę
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className={SECTION_PADDING_CLASS}>
          <SidebarMenu className="gap-2">
            {SIDEBAR_LINKS.map((link) => (
              <SidebarMenuItem key={link.to}>
                <SidebarMenuButton
                  render={<NavLink to={link.to} />}
                  isActive={pathname === link.to}
                  tooltip={link.label}
                  className="h-9 rounded-field text-label text-muted-foreground data-active:font-semibold data-active:text-foreground [&_svg]:size-4.5"
                >
                  <link.icon />
                  <span>{link.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className={SECTION_PADDING_CLASS}>
        <SidebarMenu className="gap-3">
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={`Zsynchronizowano ${lastSyncLabel}`}
              className="rounded-field bg-muted group-data-[collapsible=icon]:justify-center"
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
            <SidebarMenuButton
              size="lg"
              tooltip="Ustawienia profilu"
              className="rounded-field"
            >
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
