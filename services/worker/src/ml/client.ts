import axios from 'axios';
import { z } from 'zod';
import { env } from 'process';

const ML_URL = env.ML_SERVICE_URL || 'http://localhost:8000';
const TIMEOUT = parseInt(env.ML_REQUEST_TIMEOUT_MS || '5000', 10);

const PredictResponseSchema = z.object({
  predicted_delta_density_15: z.number(),
  predicted_density_t_plus_15: z.number(),
  inference_time_ms: z.number(),
  model_version: z.string()
});

export async function callMLService(features: any): Promise<{ delta: number, future: number, conf: 'ML' | 'EWMA_FALLBACK' }> {
  try {
    const res = await axios.post(`${ML_URL}/predict`, features, { timeout: TIMEOUT });
    const data = PredictResponseSchema.parse(res.data);
    return { delta: data.predicted_delta_density_15, future: data.predicted_density_t_plus_15, conf: 'ML' };
  } catch (error) {
    console.error(`[ML Client] Error calling FastAPI: ${(error as Error).message}. Using EWMA Fallback.`);
    // EWMA Fallback: Trend persistence
    const delta = features.observed_crowd_change_15min || features.observed_density_slope_5min * 15 || 0;
    const future = Math.max(0, features.observed_density_per_m2 + delta);
    return { delta, future, conf: 'EWMA_FALLBACK' };
  }
}
