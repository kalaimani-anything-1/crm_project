import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AppSidebar } from "@/components/AppSidebar";
import { useUser } from "@/hooks/use-user";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import OrdersPage from "@/pages/OrdersPage";
import OrderDetailPage from "@/pages/OrderDetailPage";
import ApprovalsPage from "@/pages/ApprovalsPage";
import FinancePage from "@/pages/FinancePage";
import TemplatesPage from "@/pages/TemplatesPage";
import SettingsPage from "@/pages/SettingsPage";
import AIDocumentGeneratorPage from "@/pages/AIDocumentGeneratorPage";
import CustomizationPage from "@/pages/CustomizationPage";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useUser();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [user, isLoading, setLocation]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  // Custom sidebar width for CRM application
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar userRole={user.role} />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between px-6 py-3 border-b bg-background">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      
      <Route path="/">
        <Redirect to="/dashboard" />
      </Route>
      
      <Route path="/dashboard">
        <AuthenticatedLayout>
          <DashboardPage />
        </AuthenticatedLayout>
      </Route>

      <Route path="/orders">
        <AuthenticatedLayout>
          <OrdersPage />
        </AuthenticatedLayout>
      </Route>

      <Route path="/orders/:id">
        <AuthenticatedLayout>
          <OrderDetailPage />
        </AuthenticatedLayout>
      </Route>

      <Route path="/approvals">
        <AuthenticatedLayout>
          <ApprovalsPage />
        </AuthenticatedLayout>
      </Route>

      <Route path="/finance">
        <AuthenticatedLayout>
          <FinancePage />
        </AuthenticatedLayout>
      </Route>

      <Route path="/templates">
        <AuthenticatedLayout>
          <TemplatesPage />
        </AuthenticatedLayout>
      </Route>

      <Route path="/settings">
        <AuthenticatedLayout>
          <SettingsPage />
        </AuthenticatedLayout>
      </Route>

      <Route path="/ai-generator">
        <AuthenticatedLayout>
          <AIDocumentGeneratorPage />
        </AuthenticatedLayout>
      </Route>

      <Route path="/customization">
        <AuthenticatedLayout>
          <CustomizationPage />
        </AuthenticatedLayout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
