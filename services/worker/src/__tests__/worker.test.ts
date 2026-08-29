import { describe, it, expect, vi, beforeEach } from 'vitest';
import { evaluateSafety } from '../safety/evaluator';
import { callMLService } from '../ml/client';
import axios from 'axios';
import { runTick } from '../index';
import { prisma } from '../state/db';

vi.mock('axios');
vi.mock('../state/db', () => ({
  prisma: {
    zone: { findMany: vi.fn(), update: vi.fn(), findUnique: vi.fn() },
    crowdObservation: { findFirst: vi.fn() },
    prediction: { create: vi.fn(), findFirst: vi.fn() }
  }
}));

describe('Safety Evaluator', () => {
    it('returns SAFE when density is low', () => {
        expect(evaluateSafety(0.5, 2.0)).toBe('SAFE');
    });
    it('returns WARNING when density is > 60% capacity', () => {
        expect(evaluateSafety(1.3, 2.0)).toBe('WARNING');
    });
    it('returns DANGER when density is > 85% capacity', () => {
        expect(evaluateSafety(1.8, 2.0)).toBe('DANGER');
    });
});

describe('ML Client', () => {
    it('returns ML confidence on success', async () => {
        vi.mocked(axios.post).mockResolvedValueOnce({
            data: {
                predicted_delta_density_15: 0.1,
                predicted_density_t_plus_15: 1.1,
                inference_time_ms: 10,
                model_version: '1.0.0'
            }
        });
        const res = await callMLService({ observed_density_per_m2: 1.0 });
        expect(res.conf).toBe('ML');
        expect(res.delta).toBe(0.1);
    });

    it('falls back to EWMA on API failure', async () => {
        vi.mocked(axios.post).mockRejectedValueOnce(new Error('Network error'));
        const res = await callMLService({ observed_density_per_m2: 1.0, observed_density_slope_5min: 0.01 });
        expect(res.conf).toBe('EWMA_FALLBACK');
        expect(res.future).toBe(1.15); // 1.0 + (0.01 * 15)
    });
    
    it('falls back to EWMA on malformed response', async () => {
        vi.mocked(axios.post).mockResolvedValueOnce({
            data: { bad_data: true }
        });
        const res = await callMLService({ observed_density_per_m2: 1.0, observed_density_slope_5min: 0.01 });
        expect(res.conf).toBe('EWMA_FALLBACK');
    });
});

describe('Worker Tick Loop', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('processes zones and isolates failures', async () => {
        vi.mocked(prisma.zone.findMany).mockResolvedValueOnce([
            { id: 'zone_ok', name: 'Ok', isActive: true, safeCapacityThreshold: 2000, areaM2: 1000 } as any,
            { id: 'zone_fail', name: 'Fail', isActive: true, safeCapacityThreshold: 2000, areaM2: 1000 } as any
        ]);
        
        vi.mocked(prisma.zone.findUnique).mockResolvedValue({ id: 'zone_ok', name: 'Ok', safeCapacityThreshold: 2000, areaM2: 1000 } as any);
        
        vi.mocked(prisma.crowdObservation.findFirst).mockImplementation((async ({ where }: any) => {
            if (where.zoneId === 'zone_fail') throw new Error('DB Error for one zone');
            return null;
        }) as any);

        vi.mocked(axios.post).mockResolvedValue({
            data: { predicted_delta_density_15: 0, predicted_density_t_plus_15: 0.5, inference_time_ms: 10, model_version: '1.0' }
        });

        await runTick();
        
        expect(prisma.prediction.create).toHaveBeenCalledTimes(1);
    });
});
