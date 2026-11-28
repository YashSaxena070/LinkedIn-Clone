import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorBanner({
  title = 'Unable to load data',
  message,
  onRetry,
  className,
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#CC1016]" />
        <div>
          <p className="font-semibold text-[#191919]">{title}</p>
          <p className="mt-0.5 text-red-800">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          type="button"
          variant="outline-neutral"
          size="sm"
          onClick={onRetry}
          className="shrink-0 bg-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      )}
    </div>
  );
}

