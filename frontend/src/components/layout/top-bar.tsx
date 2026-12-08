import { SidebarTrigger } from "@/components/ui/sidebar"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Moon, RefreshCcw, Sun } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { AppBreadcrumbs } from "@/components/layout/app-breadcrumbs"

export function TopBar() {
  const { theme, setTheme } = useTheme()

  function handleThemeChange(groupValue: string[]) {
    const nextTheme = groupValue[0]
    if (nextTheme === "light" || nextTheme === "dark") {
      setTheme(nextTheme)
    }
  }

  return (
    <header className="flex h-16 items-center justify-between border-b px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="sidebar:hidden" />
        <AppBreadcrumbs />
      </div>
      <div className="flex items-center justify-between gap-3">
        <ToggleGroup
          value={[theme]}
          onValueChange={handleThemeChange}
          variant="outline"
          spacing={0}
        >
          <ToggleGroupItem value="light" aria-label="Jasny motyw">
            <Sun />
          </ToggleGroupItem>
          <ToggleGroupItem value="dark" aria-label="Ciemny motyw">
            <Moon />
          </ToggleGroupItem>
        </ToggleGroup>
        <Button>
          <RefreshCcw />
          Synchronizuj
        </Button>
      </div>
    </header>
  )
}
