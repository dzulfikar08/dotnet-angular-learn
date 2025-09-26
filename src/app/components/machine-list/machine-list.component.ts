import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MachineService, SearchParams, PaginatedResponse } from '../../services/machine.service';
import { Machine } from '../../models/machine.model';
import { ToastService } from '../../services/toast.service';
import { ConfirmationDialogComponent } from '../confirmation-dialog/confirmation-dialog.component';

@Component({
    selector: 'app-machine-list',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule, ConfirmationDialogComponent],
    templateUrl: './machine-list.component.html',
    styleUrls: ['./machine-list.component.css']
})
export class MachineListComponent implements OnInit {
    machines: Machine[] = [];
    totalCount = 0;
    currentPage = 1;
    pageSize = 10;
    totalPages = 0;

    loading = signal(false);
    error: string | null = null;
    deletingId = signal<number | null>(null);
    searchTerm = '';

    // Confirmation dialog state
    showDeleteDialog = false;
    machineToDelete: Machine | null = null;

    // Use mock data for demo
    useMockData = true;

    constructor(
        private machineService: MachineService,
        private router: Router,
        private toastService: ToastService
    ) { }

    ngOnInit() {
        this.loadMachines();
    }

    loadMachines() {
        this.loading.set(true);
        this.error = null;

        if (this.useMockData) {
            // Simulate API delay
            setTimeout(() => {
                const mockMachines = this.machineService.generateMockMachines();
                const filteredMachines = this.searchTerm
                    ? mockMachines.filter(machine =>
                        machine.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                        machine.description?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                        machine.manufacturer?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                        machine.model?.toLowerCase().includes(this.searchTerm.toLowerCase())
                    )
                    : mockMachines;

                const startIndex = (this.currentPage - 1) * this.pageSize;
                const endIndex = startIndex + this.pageSize;

                this.machines = filteredMachines.slice(startIndex, endIndex);
                this.totalCount = filteredMachines.length;
                this.totalPages = Math.ceil(this.totalCount / this.pageSize);
                this.loading.set(false);
            }, 500);
        } else {
            const searchParams: SearchParams = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchTerm: this.searchTerm
            };

            this.machineService.getMachinesPaginated(searchParams).subscribe({
                next: (response: PaginatedResponse<Machine>) => {
                    this.machines = response.data;
                    this.totalCount = response.totalCount;
                    this.totalPages = response.totalPages;
                    this.loading.set(false);
                },
                error: (error) => {
                    console.error('Error loading machines:', error);
                    this.error = 'Failed to load machines. Please try again later.';
                    this.loading.set(false);
                }
            });
        }
    }

    onSearch() {
        this.currentPage = 1; // Reset to first page on search
        this.loadMachines();
    }

    onPageChange(page: number) {
        this.currentPage = page;
        this.loadMachines();
    }

    onPageSizeChange(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
        this.loadMachines();
    }

    formatDate(dateString?: string): string {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    }

    editMachine(machine: Machine) {
        this.router.navigate(['/machines', machine.id, 'edit']);
    }

    deleteMachine(machine: Machine) {
        this.machineToDelete = machine;
        this.showDeleteDialog = true;
    }

    confirmDelete() {
        if (!this.machineToDelete) return;

        const machineToDelete = this.machineToDelete;
        this.deletingId.set(machineToDelete.id);
        this.showDeleteDialog = false;

        // Simulate API call for demo
        setTimeout(() => {
            if (this.useMockData) {
                const index = this.machines.findIndex(m => m.id === machineToDelete.id);
                if (index > -1) {
                    this.machines.splice(index, 1);
                }
                this.toastService.success(`${machineToDelete.name} has been deleted successfully`);
            } else {
                this.machineService.deleteMachine(machineToDelete.id).subscribe({
                    next: () => {
                        this.toastService.success(`${machineToDelete.name} has been deleted successfully`);
                        this.loadMachines(); // Reload to refresh the list
                        this.deletingId.set(null);
                    },
                    error: (error) => {
                        console.error('Error deleting machine:', error);
                        this.toastService.error(`Failed to delete ${machineToDelete.name}. Please try again.`);
                        this.deletingId.set(null);
                    }
                });
            }
            this.machineToDelete = null;
            this.deletingId.set(null);
        }, 1000);
    }

    cancelDelete() {
        this.showDeleteDialog = false;
        this.machineToDelete = null;
    }

    isDeleting(id: number): boolean {
        return this.deletingId() === id;
    }

    addMachine() {
        this.router.navigate(['/machines/add']);
    }

    // Pagination helpers
    getPaginationPages(): number[] {
        const pages: number[] = [];
        const maxVisiblePages = 5;
        const halfVisible = Math.floor(maxVisiblePages / 2);

        let startPage = Math.max(1, this.currentPage - halfVisible);
        let endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return pages;
    }

    canGoToPreviousPage(): boolean {
        return this.currentPage > 1;
    }

    canGoToNextPage(): boolean {
        return this.currentPage < this.totalPages;
    }

    // Helper method for template
    mathMin(a: number, b: number): number {
        return Math.min(a, b);
    }
}