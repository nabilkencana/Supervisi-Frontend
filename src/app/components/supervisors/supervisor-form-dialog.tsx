'use client';

import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '../../components/ui/dialog';
import { Supervisor } from '../../lib/types';
import { SupervisorForm } from './supervisor-form';
import { Button } from '../../components/ui/button';
import { Plus, Edit } from 'lucide-react';

interface SupervisorFormDialogProps {
    supervisor?: Supervisor | null;
    onSuccess?: () => void;
    trigger?: React.ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function SupervisorFormDialog({
    supervisor,
    onSuccess,
    trigger,
    open,
    onOpenChange,
}: SupervisorFormDialogProps) {
    const [internalOpen, setInternalOpen] = React.useState(false);

    const isControlled = open !== undefined;
    const dialogOpen = isControlled ? open : internalOpen;
    const setDialogOpen = isControlled ? onOpenChange || (() => { }) : setInternalOpen;

    const handleSuccess = () => {
        setDialogOpen(false);
        if (onSuccess) onSuccess();
    };

    const handleCancel = () => {
        setDialogOpen(false);
    };

    const defaultTrigger = supervisor ? (
        <Button variant="ghost" size="sm">
            <Edit className="mr-2 h-4 w-4" />
            Edit
        </Button>
    ) : (
        <Button>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Supervisor
        </Button>
    );

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
                {trigger || defaultTrigger}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {supervisor ? 'Edit Supervisor' : 'Tambah Supervisor Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        {supervisor
                            ? 'Perbarui informasi supervisor'
                            : 'Lengkapi data untuk menambahkan supervisor baru'}
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <SupervisorForm
                        supervisor={supervisor}
                        onSuccess={handleSuccess}
                        onCancel={handleCancel}
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
}