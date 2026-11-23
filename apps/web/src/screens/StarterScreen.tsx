import type { ReactElement } from 'react';

export function StarterScreen(): ReactElement {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-6 font-sans">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-3">Hestia</h1>
        <p className="text-gray-600 mb-6">
          Frontend reset complete. The previous UI has been cleared so you can build fresh.
        </p>
        <div className="text-xs text-gray-400 border-t border-gray-100 pt-4">
          Clean slate &bull; API &amp; Auth libraries intact
        </div>
      </div>
    </main>
  );
}
