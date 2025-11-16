import { Badge } from "@/components/ui/badge";

type Stage = "Sales" | "Procurement" | "ExportDocs" | "Finance";

interface StageBadgeProps {
  stage: Stage;
}

export function StageBadge({ stage }: StageBadgeProps) {
  const getStageColor = () => {
    const colors: Record<string, string> = {
      Sales: "bg-stage-sales text-white",
      Procurement: "bg-stage-procurement text-white",
      ExportDocs: "bg-stage-exportdocs text-white",
      Finance: "bg-stage-finance text-white",
    };
    return colors[stage] || "bg-muted text-muted-foreground";
  };

  return (
    <Badge className={`${getStageColor()} no-default-hover-elevate no-default-active-elevate`} data-testid={`badge-stage-${stage.toLowerCase()}`}>
      {stage === "ExportDocs" ? "Export Docs" : stage}
    </Badge>
  );
}
