import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
    id: string;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    duration?: number;
}

@Injectable({
    providedIn: 'root'
})
export class ToastService {
    private toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
    public toasts$ = this.toastsSubject.asObservable();

    private generateId(): string {
        return Math.random().toString(36).substr(2, 9);
    }

    show(message: string, type: ToastMessage['type'], duration: number = 5000) {
        const toast: ToastMessage = {
            id: this.generateId(),
            message,
            type,
            duration
        };

        const currentToasts = this.toastsSubject.value;
        this.toastsSubject.next([...currentToasts, toast]);

        if (duration > 0) {
            setTimeout(() => {
                this.dismiss(toast.id);
            }, duration);
        }
    }

    success(message: string, duration: number = 5000) {
        this.show(message, 'success', duration);
    }

    error(message: string, duration: number = 8000) {
        this.show(message, 'error', duration);
    }

    info(message: string, duration: number = 5000) {
        this.show(message, 'info', duration);
    }

    warning(message: string, duration: number = 6000) {
        this.show(message, 'warning', duration);
    }

    dismiss(id: string) {
        const currentToasts = this.toastsSubject.value;
        this.toastsSubject.next(currentToasts.filter(toast => toast.id !== id));
    }

    dismissAll() {
        this.toastsSubject.next([]);
    }
}
