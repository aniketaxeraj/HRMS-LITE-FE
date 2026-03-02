import { AlertCircle } from 'lucide-react';

export default function ErrorAlert({ message }: { message: string }) {
    return (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
            <p>{message}</p>
        </div>
    );
}
