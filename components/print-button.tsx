'use client';

import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';
import { toast } from 'sonner';

export function PrintButton() {
  const handlePrint = () => {
    // Show instructions for hiding headers/footers
    toast.info('Tip: In print dialog, disable "Headers and footers" for a clean PDF', {
      duration: 5000,
    });
    
    // Trigger print
    setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <Button size="sm" onClick={handlePrint}>
      <Printer className="h-4 w-4 mr-2" />
      Print / Save PDF
    </Button>
  );
}
