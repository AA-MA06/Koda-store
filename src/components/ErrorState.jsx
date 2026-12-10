import { AlertCircle } from "lucide-react";

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-red-50 border border-red-200 rounded-xl text-center my-6">
      <div className="bg-red-100 p-3 rounded-full mb-4">
        <AlertCircle size={32} className="text-red-600" />
      </div>
      <h2 className="text-lg font-bold text-red-800 mb-2">
        Oops! Something went wrong
      </h2>
      <p className="text-red-600 mb-6 max-w-md">{message}</p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-red-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
