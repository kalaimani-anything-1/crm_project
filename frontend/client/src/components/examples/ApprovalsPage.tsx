import ApprovalsPage from '../../pages/ApprovalsPage';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';

export default function ApprovalsPageExample() {
  return (
    <TooltipProvider>
      <ApprovalsPage />
      <Toaster />
    </TooltipProvider>
  );
}
