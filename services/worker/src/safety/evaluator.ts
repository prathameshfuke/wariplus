import { ZoneStatus } from '@prisma/client';

export function evaluateSafety(futureDensity: number, maxCapacityM2: number): ZoneStatus {
    // Arbitrary threshold map for the hackathon
    // DANGER = > 85% capacity, WARNING = > 60% capacity
    const ratio = futureDensity / (maxCapacityM2 || 1);
    if (ratio > 0.85) return 'DANGER';
    if (ratio > 0.60) return 'WARNING';
    return 'SAFE';
}
