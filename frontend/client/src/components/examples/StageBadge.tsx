import { StageBadge } from '../StageBadge';

export default function StageBadgeExample() {
  return (
    <div className="flex flex-wrap gap-2 p-4">
      <StageBadge stage="Sales" />
      <StageBadge stage="Procurement" />
      <StageBadge stage="ExportDocs" />
      <StageBadge stage="Finance" />
    </div>
  );
}
