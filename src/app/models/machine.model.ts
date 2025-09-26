export interface Machine {
    id: number;
    name: string;
    description?: string;
    model?: string;
    manufacturer?: string;
    lastMaintenanceDate?: string;
    isActive: boolean;
    createdAt: string;
}
