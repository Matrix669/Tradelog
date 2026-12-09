import { Moon, RefreshCw, Sun } from "lucide-react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/theme-provider"
import { AppBreadcrumbs } from "@/components/layout/app-breadcrumbs"
import { PageContainer } from "@/components/layout/page-container"
import { cn } from "@/lib/utils"

// Segment ma stałą szerokość (w-8), żeby wskaźnik przesuwał się o znaną
// odległość: 8 (segment) + 1 (gap przy spacing={1}) = translate-x-9.
// relative: segment leży nad wskaźnikiem (absolute), jego tło jest przezroczyste.
const THEME_ITEM_CLASS =
  "relative w-8 rounded-field px-0 text-muted-foreground hover:bg-transparent aria-pressed:bg-transparent aria-pressed:text-foreground"

export function TopBar() {
  const { theme, setTheme } = useTheme()

  function handleThemeChange(groupValue: string[]) {
    const nextTheme = groupValue[0]
    if (nextTheme === "light" || nextTheme === "dark") {
      setTheme(nextTheme)
    }
  }

  return (
    <header className="border-b">
      <PageContainer className="flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          <SidebarTrigger className="sidebar:hidden" />
          <AppBreadcrumbs />
        </div>
        <div className="flex items-center gap-3">
          <ToggleGroup
            value={[theme]}
            onValueChange={handleThemeChange}
            spacing={1}
            className="relative rounded-field bg-muted p-1"
          >
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-1 left-1 size-8 rounded-field bg-card motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out",
                theme === "dark" && "translate-x-9"
              )}
            />
            <ToggleGroupItem
              value="light"
              aria-label="Jasny motyw"
              className={THEME_ITEM_CLASS}
            >
              <Sun />
            </ToggleGroupItem>
            <ToggleGroupItem
              value="dark"
              aria-label="Ciemny motyw"
              className={THEME_ITEM_CLASS}
            >
              <Moon />
            </ToggleGroupItem>
          </ToggleGroup>
          <Button variant="outline" className="border-border-strong bg-card">
            <RefreshCw />
            Synchronizuj
          </Button>
        </div>
      </PageContainer>
    </header>
  )
}
