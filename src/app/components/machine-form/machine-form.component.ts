import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MachineService } from '../../services/machine.service';
import { Machine } from '../../models/machine.model';
import { ToastService } from '../../services/toast.service';

@Component({
    selector: 'app-machine-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './machine-form.component.html',
    styleUrls: ['./machine-form.component.css']
})
export class MachineFormComponent implements OnInit, OnChanges {
    @Input() machine?: Machine | null;
    @Output() formSubmitted = new EventEmitter<void>();

    machineForm: FormGroup;
    isSubmitting = signal(false);
    isEditMode = signal(false);
    isLoading = signal(false);

    constructor(
        private fb: FormBuilder,
        private machineService: MachineService,
        private router: Router,
        private route: ActivatedRoute,
        private toastService: ToastService
    ) {
        this.machineForm = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(2)]],
            description: [''],
            model: [''],
            manufacturer: [''],
            isActive: [true],
            lastMaintenanceDate: ['']
        });
    }

    ngOnInit() {
        this.route.params.subscribe(params => {
            const id = params['id'];
            if (id && !this.machine) {
                this.loadMachine(id);
            }
        });
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['machine'] && this.machine) {
            this.isEditMode.set(true);
            this.populateForm(this.machine);
        }
    }

    private loadMachine(id: string) {
        this.isLoading.set(true);
        this.isEditMode.set(true);

        this.machineService.getMachine(+id).subscribe({
            next: (machine) => {
                this.machine = machine;
                this.populateForm(machine);
                this.isLoading.set(false);
            },
            error: (error) => {
                console.error('Error loading machine:', error);
                this.isLoading.set(false);
                this.router.navigate(['/machines']);
            }
        });
    }

    private populateForm(machine: Machine) {
        this.machineForm.patchValue({
            name: machine.name,
            description: machine.description || '',
            model: machine.model || '',
            manufacturer: machine.manufacturer || '',
            isActive: machine.isActive,
            lastMaintenanceDate: machine.lastMaintenanceDate
                ? new Date(machine.lastMaintenanceDate).toISOString().split('T')[0]
                : ''
        });
    }

    onSubmit(): void {
        if (this.machineForm.invalid) {
            this.markFormGroupTouched();
            return;
        }

        this.isSubmitting.set(true);
        const formValue = this.machineForm.value;

        const machineData: Partial<Machine> = {
            name: formValue.name,
            description: formValue.description || undefined,
            model: formValue.model || undefined,
            manufacturer: formValue.manufacturer || undefined,
            isActive: formValue.isActive,
            lastMaintenanceDate: formValue.lastMaintenanceDate
                ? new Date(formValue.lastMaintenanceDate).toISOString()
                : undefined
        };

        if (this.isEditMode() && this.machine?.id) {
            this.machineService.updateMachine(this.machine.id, machineData).subscribe({
                next: () => {
                    this.toastService.success(`${machineData.name} has been updated successfully`);
                    this.formSubmitted.emit();
                    this.router.navigate(['/machines']);
                },
                error: (error) => {
                    console.error('Error updating machine:', error);
                    this.toastService.error('Failed to update machine. Please try again.');
                    this.isSubmitting.set(false);
                }
            });
        } else {
            this.machineService.createMachine(machineData).subscribe({
                next: () => {
                    this.toastService.success(`${machineData.name} has been created successfully`);
                    this.formSubmitted.emit();
                    this.router.navigate(['/machines']);
                },
                error: (error) => {
                    console.error('Error creating machine:', error);
                    this.toastService.error('Failed to create machine. Please try again.');
                    this.isSubmitting.set(false);
                }
            });
        }
    }

    onCancel(): void {
        this.router.navigate(['/machines']);
    }

    private markFormGroupTouched(): void {
        Object.keys(this.machineForm.controls).forEach(key => {
            const control = this.machineForm.get(key);
            control?.markAsTouched();
        });
    }

    getErrorMessage(fieldName: string): string {
        const control = this.machineForm.get(fieldName);
        if (control?.errors && control.touched) {
            if (control.errors['required']) {
                return `${fieldName} is required`;
            }
            if (control.errors['minlength']) {
                return `${fieldName} must be at least ${control.errors['minlength'].requiredLength} characters long`;
            }
        }
        return '';
    }
}