import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Upload, FileText, Edit, Trash2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface Template {
  id: string;
  name: string;
  docType: string;
  variables: string[];
  baseFilePath?: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function TemplatesPage() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [docType, setDocType] = useState("");
  const [variables, setVariables] = useState("");
  const [baseFile, setBaseFile] = useState<File | null>(null);

  // Fetch templates from backend
  const { data: templates = [], isLoading, error } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
  });

  // Create template mutation
  const createTemplateMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch("/api/templates", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create template");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Template created",
        description: `${templateName} has been added to templates`,
      });
      // Reset form
      setIsDialogOpen(false);
      setTemplateName("");
      setDocType("");
      setVariables("");
      setBaseFile(null);
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to create template",
        description: error.message,
      });
    },
  });

  // Delete template mutation
  const deleteTemplateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      const response = await fetch(`/api/templates/${templateId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete template");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Template deleted",
        description: "Template has been removed successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to delete template",
        description: error.message,
      });
    },
  });

  const handleCreateTemplate = () => {
    if (!templateName || !docType) {
      toast({
        variant: "destructive",
        title: "Missing fields",
        description: "Please fill in template name and document type",
      });
      return;
    }

    const formData = new FormData();
    formData.append("name", templateName);
    formData.append("docType", docType);
    
    // Parse variables from comma-separated string
    const variablesArray = variables
      .split(",")
      .map((v) => v.trim())
      .filter((v) => v.length > 0);
    formData.append("variables", JSON.stringify(variablesArray));

    if (baseFile) {
      formData.append("baseFile", baseFile);
    }

    createTemplateMutation.mutate(formData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setBaseFile(e.target.files[0]);
    }
  };

  const handleDeleteTemplate = (templateId: string, templateName: string) => {
    if (confirm(`Are you sure you want to delete "${templateName}"?`)) {
      deleteTemplateMutation.mutate(templateId);
    }
  };

  if (error) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">Failed to load templates: {(error as Error).message}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Templates</h1>
          <p className="text-muted-foreground mt-1">Manage document templates for automated generation</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-template">
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Template</DialogTitle>
              <DialogDescription>
                Upload a base document and define variables for dynamic content
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="template-name">Template Name</Label>
                <Input
                  id="template-name"
                  placeholder="e.g., Standard Quotation"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  data-testid="input-template-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doc-type">Document Type</Label>
                <Input
                  id="doc-type"
                  placeholder="e.g., Quotation, PI, Invoice"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  data-testid="input-doc-type"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="variables">Variables (comma-separated)</Label>
                <Input
                  id="variables"
                  placeholder="e.g., clientName, orderID, totalValue"
                  value={variables}
                  onChange={(e) => setVariables(e.target.value)}
                  data-testid="input-variables"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="base-file">Upload Base Document (Optional)</Label>
                <Input
                  id="base-file"
                  type="file"
                  accept=".docx,.html,.pdf"
                  onChange={handleFileChange}
                  data-testid="input-base-file"
                />
                {baseFile && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {baseFile.name}
                  </p>
                )}
              </div>
              <Button 
                onClick={handleCreateTemplate} 
                className="w-full" 
                data-testid="button-save-template"
                disabled={createTemplateMutation.isPending}
              >
                {createTemplateMutation.isPending ? "Creating..." : "Create Template"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Template Library ({templates.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Loading templates...</p>
            </div>
          ) : templates.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No templates found. Create your first template to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Template Name</TableHead>
                  <TableHead>Document Type</TableHead>
                  <TableHead>Variables</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.map((template) => (
                  <TableRow key={template.id} data-testid={`row-template-${template.id}`}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        {template.name}
                      </div>
                    </TableCell>
                    <TableCell>{template.docType}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {template.variables && template.variables.length > 0 ? (
                          template.variables.map((variable) => (
                            <code key={variable} className="px-2 py-0.5 bg-muted rounded text-xs font-mono">
                              {`{{${variable}}}`}
                            </code>
                          ))
                        ) : (
                          <span className="text-muted-foreground text-sm">No variables</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          data-testid={`button-edit-${template.id}`}
                          disabled
                          title="Edit functionality coming soon"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          data-testid={`button-delete-${template.id}`}
                          onClick={() => handleDeleteTemplate(template.id, template.name)}
                          disabled={deleteTemplateMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Generate from Template</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Use the AI Generator page to automatically generate documents from templates
          </p>
          <Button asChild>
            <a href="/ai-generator">
              <FileText className="h-4 w-4 mr-2" />
              Go to AI Generator
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
