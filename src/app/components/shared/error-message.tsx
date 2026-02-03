import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorMessageProps {
    title?: string;
    description: string;
    action?: React.ReactNode;
}

export function ErrorMessage({
    title = 'Terjadi Kesalahan',
    description,
    action,
}: ErrorMessageProps) {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {description}
            </p>
            {action && (
                <div className="flex justify-center">
                    {action}
                </div>
            )}
        </div>
    );
}