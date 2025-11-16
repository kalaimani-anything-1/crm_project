import { StatusBadge } from '../StatusBadge';

export default function StatusBadgeExample() {
  return (
    <div className="flex flex-wrap gap-2 p-4">
      <StatusBadge status="Draft" type="document" />
      <StatusBadge status="Submitted" type="document" />
      <StatusBadge status="UnderReview" type="document" />
      <StatusBadge status="Approved" type="document" />
      <StatusBadge status="Rejected" type="document" />
      <StatusBadge status="Enquiry" type="order" />
      <StatusBadge status="Completed" type="order" />
    </div>
  );
}
