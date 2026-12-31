import { AppSidebar } from "@/components/app-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { CallLogProvider } from "@/components/trucks/call-log";
import { requireAdmin } from "@/lib/session";
import { getOpenCall } from "@/server/truck-search";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();

  return (
    <SidebarProvider>
      <AppSidebar email={user.email} />
      <SidebarInset>
        <header className="hidden h-12 items-center border-b bg-background px-4 md:flex">
          <SidebarTrigger />
        </header>
        <div className="flex-1 p-4 max-md:pb-[calc(env(safe-area-inset-bottom)+4.75rem)] md:p-6">
          <CallLogProvider initialCall={await getOpenCall()}>{children}</CallLogProvider>
        </div>
      </SidebarInset>
      <BottomNav />
    </SidebarProvider>
  );
}
