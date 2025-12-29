export interface Goal {
    id?: string;

    title: string;
    countryCode: string;
    indicatorId: string;

    targetValue: number;
    targetYear: number;

    direction: 'increase' | 'decrease';
    status: 'active' | 'completed' | 'archived';

    notes?: string;
    createdAt?: string;
}
