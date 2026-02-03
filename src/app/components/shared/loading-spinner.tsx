import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
    message?: string;
    fullScreen?: boolean;
}

export function LoadingSpinner({
    message = 'Memuat...',
    fullScreen = false
}: LoadingSpinnerProps) {
    const content = (
        <div className="flex flex-col items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            {message && (
                <p className="mt-4 text-sm text-muted-foreground">{message}</p>
            )}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-50">
                {content}
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-[200px]">
            {content}
        </div>
    );
}