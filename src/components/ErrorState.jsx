import { AlertCircle, RotateCcw } from "lucide-react";

export default function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="my-6 flex flex-col items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10 px-6 py-12 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-rose-500/15 ring-8 ring-rose-500/5">
        <AlertCircle size={28} className="text-rose-500 dark:text-rose-400" />
      </div>
      <h2 className="mb-2 text-lg font-bold text-rose-600 dark:text-rose-400">
        Oops! Something went wrong
      </h2>
      <p className="mb-6 max-w-md text-sm text-muted">{message}</p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-2.5 font-semibold text-white shadow-md shadow-rose-600/25 transition-all hover:bg-rose-700 active:scale-95"
        >
          <RotateCcw size={16} /> Try Again
        </button>
      )}
    </div>
  );
}
