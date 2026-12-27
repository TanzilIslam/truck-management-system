import { AppSidebar } from "@/components/app-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { requireAdmin } from "@/lib/session";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();

  return (
    <SidebarProvider>
      <AppSidebar email={user.email} />
      <SidebarInset className="bg-muted">
        <header className="hidden h-12 items-center border-b bg-background px-4 md:flex">
          <SidebarTrigger />
        </header>
        <div className="flex-1 p-4 max-md:pb-20 md:p-6">{children}</div>
      </SidebarInset>
      <BottomNav />
    </SidebarProvider>
  );
}
