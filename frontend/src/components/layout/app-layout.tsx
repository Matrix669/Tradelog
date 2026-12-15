import { Outlet } from "react-router"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { TopBar } from "@/components/layout/top-bar"
import { PageContainer } from "@/components/layout/page-container"

export function AppLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <TopBar />
        <PageContainer className="py-6">
          <Outlet />
        </PageContainer>
      </SidebarInset>
    </SidebarProvider>
  )
}
