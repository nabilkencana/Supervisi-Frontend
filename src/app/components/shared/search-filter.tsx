import React from 'react';
import { Input } from '../../components/ui/input';
import { Search } from 'lucide-react';

interface SearchFilterProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export function SearchFilter({
    value,
    onChange,
    placeholder = 'Cari...',
    className = '',
}: SearchFilterProps) {
    return (
        <div className={`relative ${className}`}>
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
                type="search"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="pl-10 w-full sm:w-[300px]"
            />
        </div>
    );
}