import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Machine } from '../models/machine.model';

export interface PaginatedResponse<T> {
    data: T[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
}

export interface SearchParams {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

@Injectable({
    providedIn: 'root'
})
export class MachineService {
    // Configure your API URL according to the terminal output
    // When terminal shows "listening on port 5244" -> use 'http://localhost:5244/api/machine'
    // When terminal shows "listening on port 7100" -> use 'https://localhost:7100/api/machine'  
    private apiUrl = 'http://localhost:5244/api/machine';

    constructor(private http: HttpClient) { }

    getMachines(): Observable<Machine[]> {
        return this.http.get<Machine[]>(this.apiUrl);
    }

    getMachinesPaginated(searchParams: SearchParams = {}): Observable<PaginatedResponse<Machine>> {
        let params = new HttpParams();

        if (searchParams.pageNumber !== undefined) {
            params = params.set('pageNumber', searchParams.pageNumber.toString());
        }

        if (searchParams.pageSize !== undefined) {
            params = params.set('pageSize', searchParams.pageSize.toString());
        }

        if (searchParams.searchTerm) {
            params = params.set('searchTerm', searchParams.searchTerm);
        }

        if (searchParams.sortBy) {
            params = params.set('sortBy', searchParams.sortBy);
        }

        if (searchParams.sortOrder) {
            params = params.set('sortOrder', searchParams.sortOrder);
        }

        return this.http.get<PaginatedResponse<Machine>>(`${this.apiUrl}/paginated`, { params });
    }

    getMachine(id: number): Observable<Machine> {
        return this.http.get<Machine>(`${this.apiUrl}/${id}`);
    }

    createMachine(machine: Partial<Machine>): Observable<Machine> {
        return this.http.post<Machine>(this.apiUrl, machine);
    }

    updateMachine(id: number, machine: Partial<Machine>): Observable<Machine> {
        return this.http.put<Machine>(`${this.apiUrl}/${id}`, { ...machine, id });
    }

    deleteMachine(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    // Helper method to generate mock data for testing
    generateMockMachines(): Machine[] {
        const mockMachines: Machine[] = [];
        const manufacturers = ['Caterpillar', 'John Deere', 'Komatsu', 'Volvo', 'Hitachi', 'Liebherr', 'Case', 'JCB'];
        const models = ['CAT320', 'JD370', 'KOM101', 'VL201', 'HT220', 'LH250', 'CS180', 'JCB85'];
        const prefixes = ['Excavator', 'Bulldozer', 'Loader', 'Crane', 'Compactor', 'Driller', 'Backhoe', 'Skid Steer'];

        for (let i = 1; i <= 20; i++) {
            const manufacturer = manufacturers[Math.floor(Math.random() * manufacturers.length)];
            const model = models[Math.floor(Math.random() * models.length)];
            const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
            const name = `${prefix} ${manufacturer} ${model}-${i.toString().padStart(3, '0')}`;

            mockMachines.push({
                id: i,
                name: name,
                description: `A high-performance ${prefix.toLowerCase()} manufactured by ${manufacturer}`,
                model: model,
                manufacturer: manufacturer,
                lastMaintenanceDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
                isActive: Math.random() > 0.2,
                createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
            });
        }

        return mockMachines;
    }
}
