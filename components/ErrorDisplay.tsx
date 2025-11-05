import React from 'react';
import { ErrorIcon, ResetIcon } from './Icons';

interface ErrorDisplayProps {
  error: string | null;
  onReset: () => void;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, onReset }) => {
  return (
    <div className="bg-red-900/20 border border-red-500 text-red-300 p-6 rounded-xl shadow-lg w-full flex flex-col items-center text-center">
      <ErrorIcon className="h-12 w-12 text-red-400 mb-4" />
      <h2 className="text-xl font-semibold text-white mb-2">An Error Occurred</h2>
      <p className="mb-6">{error || 'Something went wrong.'}</p>
      <button
        onClick={onReset}
        className="inline-flex items-center justify-center px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-full transition-colors"
      >
        <ResetIcon className="h-5 w-5 mr-2" />
        Try Again
      </button>
    </div>
  );
};

export default ErrorDisplay;
