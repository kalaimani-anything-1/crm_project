import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palette, Layout, Sparkles, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface CustomizationPreference {
  id: string;
  userId: string;
  scope: string;
  dashboardWidgets: string[];
  themeColors: Record<string, string>;
  layoutSettings: Record<string, any>;
  brandingSettings: Record<string, string>;
}

export default function CustomizationPage() {
  const { toast } = useToast();

  // Fetch current customization preferences
  const { data: preferences, isLoading } = useQuery<CustomizationPreference>({
    queryKey: ["/api/customization"],
  });

  const [dashboardWidgets, setDashboardWidgets] = useState<string[]>(
    preferences?.dashboardWidgets || ["activeOrders", "approvalsPending", "docsInProgress", "paymentsDue"]
  );

  const [themeColors, setThemeColors] = useState<Record<string, string>>(
    preferences?.themeColors || {}
  );

  const [brandingSettings, setBrandingSettings] = useState<Record<string, string>>(
    preferences?.brandingSettings || {}
  );

  // Update customization preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/customization", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customization"] });
      toast({
        title: "Customization saved",
        description: "Your preferences have been updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to save customization",
        description: error.message,
      });
    },
  });

  const handleSave = () => {
    updatePreferencesMutation.mutate({
      dashboardWidgets,
      themeColors,
      brandingSettings,
      layoutSettings: {},
      scope: "user",
    });
  };

  const toggleWidget = (widgetId: string) => {
    setDashboardWidgets((prev) =>
      prev.includes(widgetId)
        ? prev.filter((id) => id !== widgetId)
        : [...prev, widgetId]
    );
  };

  const widgets = [
    { id: "activeOrders", name: "Active Orders", description: "Display count of active orders" },
    { id: "approvalsPending", name: "Pending Approvals", description: "Display count of pending approvals" },
    { id: "docsInProgress", name: "Documents In Progress", description: "Display count of documents in progress" },
    { id: "paymentsDue", name: "Payments Due", description: "Display total payments due" },
  ];

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading customization settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Customization Hub</h1>
          <p className="text-muted-foreground mt-1">Customize your system's appearance and behavior</p>
        </div>
        <Button onClick={handleSave} disabled={updatePreferencesMutation.isPending} data-testid="button-save-customization">
          <Save className="h-4 w-4 mr-2" />
          {updatePreferencesMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-4">
        <TabsList>
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            <Layout className="h-4 w-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="theme" data-testid="tab-theme">
            <Palette className="h-4 w-4 mr-2" />
            Theme & Colors
          </TabsTrigger>
          <TabsTrigger value="branding" data-testid="tab-branding">
            <Sparkles className="h-4 w-4 mr-2" />
            Branding
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dashboard Widgets</CardTitle>
              <CardDescription>
                Choose which widgets to display on your dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {widgets.map((widget) => (
                <div
                  key={widget.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                  data-testid={`widget-toggle-${widget.id}`}
                >
                  <div className="space-y-0.5">
                    <Label className="text-base">{widget.name}</Label>
                    <p className="text-sm text-muted-foreground">
                      {widget.description}
                    </p>
                  </div>
                  <Switch
                    checked={dashboardWidgets.includes(widget.id)}
                    onCheckedChange={() => toggleWidget(widget.id)}
                    data-testid={`switch-${widget.id}`}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="theme" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Theme Colors</CardTitle>
              <CardDescription>
                Customize your system's color scheme (Coming Soon)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="primary-color">Primary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="primary-color"
                      type="color"
                      value={themeColors.primary || "#007bff"}
                      onChange={(e) => setThemeColors({ ...themeColors, primary: e.target.value })}
                      className="w-20 h-10"
                      disabled
                    />
                    <Input
                      value={themeColors.primary || "#007bff"}
                      onChange={(e) => setThemeColors({ ...themeColors, primary: e.target.value })}
                      placeholder="#007bff"
                      disabled
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accent-color">Accent Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="accent-color"
                      type="color"
                      value={themeColors.accent || "#28a745"}
                      onChange={(e) => setThemeColors({ ...themeColors, accent: e.target.value })}
                      className="w-20 h-10"
                      disabled
                    />
                    <Input
                      value={themeColors.accent || "#28a745"}
                      onChange={(e) => setThemeColors({ ...themeColors, accent: e.target.value })}
                      placeholder="#28a745"
                      disabled
                    />
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Theme customization will be available in a future update
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branding" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Company Branding</CardTitle>
              <CardDescription>
                Customize your company name and branding
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="company-name">Company Name</Label>
                <Input
                  id="company-name"
                  placeholder="MM Exports"
                  value={brandingSettings.companyName || "MM Exports"}
                  onChange={(e) => setBrandingSettings({ ...brandingSettings, companyName: e.target.value })}
                  data-testid="input-company-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-tagline">Tagline</Label>
                <Input
                  id="company-tagline"
                  placeholder="Export Trading Management"
                  value={brandingSettings.tagline || "Export Trading Management"}
                  onChange={(e) => setBrandingSettings({ ...brandingSettings, tagline: e.target.value })}
                  data-testid="input-tagline"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="logo-url">Logo URL (Optional)</Label>
                <Input
                  id="logo-url"
                  placeholder="https://example.com/logo.png"
                  value={brandingSettings.logoUrl || ""}
                  onChange={(e) => setBrandingSettings({ ...brandingSettings, logoUrl: e.target.value })}
                  data-testid="input-logo-url"
                />
                <p className="text-sm text-muted-foreground">
                  Enter a URL to an image file to use as your company logo
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
