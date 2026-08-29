import { env as procEnv } from 'process';
import { prisma } from './state/db';
import { buildFeatures } from './features/builder';
import { callMLService } from './ml/client';
import { evaluateSafety } from './safety/evaluator';
import axios from 'axios';
import { Events } from '@wariplus/event-contracts';

const TICK_MS = parseInt(procEnv.WORKER_TICK_INTERVAL_MS || '60000', 10);
const API_URL = procEnv.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const SECRET = procEnv.JWT_SECRET || 'super-secret-dev-key-do-not-use-in-prod';

let isRunning = false;

async function broadcastEvent(event: string, payload: any, rooms: string[]) {
    try {
        await axios.post(`${API_URL}/api/v1/internal/broadcast`, {
            event,
            payload,
            rooms
        }, {
            headers: { Authorization: `Bearer ${SECRET}` }
        });
    } catch (e) {
        console.error(`[Worker] Failed to broadcast ${event}:`, (e as Error).message);
    }
}

async function processZone(zone: any) {
    console.log(`[Worker] Processing Zone: ${zone.id}`);
    
    // 1 & 2 & 3 & 4. Build features
    const features = await buildFeatures(zone.id);
    
    // 5 & 6. Call FastAPI
    const { delta, future, conf } = await callMLService(features);
    
    // 8. Calculate future crowd
    const predictedCrowd = Math.round(future * zone.areaM2);
    
    // 9 & 10. Decide safety
    const safeCapacity = (zone.safeCapacityThreshold || 2000) / (zone.areaM2 || 1000);
    const predictedStatus = evaluateSafety(future, safeCapacity);
    
    // 11. Persist Prediction
    const prediction = await prisma.prediction.create({
        data: {
            zoneId: zone.id,
            forecastHorizonMin: 15,
            observedDensity: features.observed_density_per_m2,
            predictedDeltaDensity15: delta,
            predictedDensityT15: future,
            predictedCrowdT15: predictedCrowd,
            safeCapacity: zone.safeCapacityThreshold,
            predictedStatus,
            confidence: conf,
            modelVersion: '1.0.0'
        }
    });

    await prisma.zone.update({
        where: { id: zone.id },
        data: { predictedStatus }
    });

    // 12. Emit zone:prediction
    await broadcastEvent(Events.ZONE_PREDICTION, {
        zoneId: zone.id,
        predictedStatus,
        predictedDensityT15: future,
        predictedCrowdT15: predictedCrowd,
        breachExpectedAt: predictedStatus !== 'SAFE' ? new Date(Date.now() + 15*60000).toISOString() : null,
        confidence: conf
    }, [`zone:${zone.id}`]);

    // 13 & 14. Emit zone:alert (with deduplication logic)
    const prev = await prisma.prediction.findFirst({
        where: { zoneId: zone.id, id: { not: prediction.id } },
        orderBy: { createdAt: 'desc' }
    });

    const isNewAlert = !prev || prev.predictedStatus !== predictedStatus;

    if (isNewAlert && (predictedStatus === 'WARNING' || predictedStatus === 'DANGER')) {
        await broadcastEvent(Events.ZONE_ALERT, {
            zoneId: zone.id,
            alertType: predictedStatus === 'DANGER' ? 'DANGER_PREDICTED' : 'WARNING_PREDICTED',
            predictedStatus,
            message: `Zone ${zone.name} is predicted to breach ${predictedStatus} capacity in 15 minutes.`,
            triggeredAt: new Date().toISOString()
        }, [`zone:${zone.id}`]);
        console.log(`[Worker] Emitted ALERT for Zone: ${zone.id}`);
    }
}

export async function runTick() {
    if (isRunning) return;
    isRunning = true;
    const start = Date.now();
    try {
        const zones = await prisma.zone.findMany({ where: { isActive: true } });
        for (const zone of zones) {
            try {
                await processZone(zone);
            } catch (err) {
                console.error(`[Worker] Error processing zone ${zone.id}:`, err);
            }
        }
        console.log(`[Worker] Tick completed in ${Date.now() - start}ms`);
    } catch (e) {
        console.error('[Worker] Fatal tick error:', e);
    } finally {
        isRunning = false;
    }
}

// Start loop if run directly
if (require.main === module) {
    console.log(`[Worker] Starting loop, interval ${TICK_MS}ms`);
    setInterval(runTick, TICK_MS);
    runTick();
}
