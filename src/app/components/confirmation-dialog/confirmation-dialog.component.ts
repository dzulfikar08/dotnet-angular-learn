import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-confirmation-dialog',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div *ngIf="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" (click)="closeDialog()">
      <div class="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 p-8 max-w-md w-full mx-4" 
           (click)="$event.stopPropagation()">
        <div class="flex items-center mb-6">
          <div class="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <h3 class="text-xl font-bold text-gray-900">{{ title }}</h3>
        </div>
        
        <p class="text-gray-700 mb-8 leading-relaxed">
          {{ message }}
        </p>
        
        <div class="flex flex-col sm:flex-row gap-3 sm:justify-end">
          <button 
            type="button" 
            (click)="confirm()"
            class="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/30 transition-all duration-200">
            {{ confirmButtonText }}
          </button>
          <button 
            type="button" 
            (click)="cancel()"
            class="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-3 px-6 rounded-xl focus:outline-none focus:ring-4 focus:ring-gray-500/20 transition-all duration-200">
            {{ cancelButtonText }}
          </button>
        </div>
      </div>
    </div>
  `,
    styles: []
})
export class ConfirmationDialogComponent {
    @Input() show = false;
    @Input() title = 'Confirm Action';
    @Input() message = 'Are you sure you want to proceed?';
    @Input() confirmButtonText = 'Confirm';
    @Input() cancelButtonText = 'Cancel';
    @Output() confirmClicked = new EventEmitter<void>();
    @Output() cancelClicked = new EventEmitter<void>();

    confirm() {
        this.confirmClicked.emit();
        this.closeDialog();
    }

    cancel() {
        this.cancelClicked.emit();
        this.closeDialog();
    }

    closeDialog() {
        this.cancel();
    }
}
