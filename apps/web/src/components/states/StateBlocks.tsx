import type { ReactElement } from 'react';

export interface ErrorStateProps {
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  alternative?: { label: string; onAction: () => void };
}

export function ErrorState({
  message,
  retryLabel,
  onRetry,
  alternative,
}: ErrorStateProps): ReactElement {
  return (
    <div role="alert" className="p-4 rounded border border-red-200 bg-red-50 text-red-800">
      <p className="font-medium">{message}</p>
      <div className="mt-2 flex gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-3 py-1 bg-red-600 text-white rounded text-sm"
          >
            {retryLabel ?? 'Retry'}
          </button>
        )}
        {alternative && (
          <button
            type="button"
            onClick={alternative.onAction}
            className="px-3 py-1 bg-gray-200 text-gray-800 rounded text-sm"
          >
            {alternative.label}
          </button>
        )}
      </div>
    </div>
  );
}
