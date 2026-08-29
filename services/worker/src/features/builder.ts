import { prisma } from '../state/db';

export async function buildFeatures(zoneId: string) {
    const zone = await prisma.zone.findUnique({ where: { id: zoneId } });
    if (!zone) throw new Error("Zone not found");

    // Fetch latest observation
    const latest = await prisma.crowdObservation.findFirst({
        where: { zoneId },
        orderBy: { observedAt: 'desc' }
    });

    const now = new Date();
    const crowdCount = latest ? latest.observedCrowdCount : 0;
    const density = latest ? latest.observedDensityM2 : 0.0;
    const maxCapacityDens = (zone.safeCapacityThreshold || 2000) / (zone.areaM2 || 1000);

    // Dummy values for derived features to satisfy 43-field schema
    return {
        observed_crowd_count: crowdCount,
        observed_density_per_m2: density,
        observed_crowd_change_1min: 0.0,
        observed_crowd_change_5min: 0.0,
        observed_flow_rate_5min: 0.0,
        observed_crowd_lag_1min: crowdCount,
        observed_crowd_lag_5min: crowdCount,
        observed_crowd_lag_10min: crowdCount,
        observed_crowd_lag_15min: crowdCount,
        observed_density_lag_1min: density,
        observed_density_lag_5min: density,
        observed_density_lag_10min: density,
        observed_density_lag_15min: density,
        observed_density_roll_mean_5min: density,
        observed_density_roll_mean_15min: density,
        observed_density_roll_std_15min: 0.0,
        observed_density_slope_5min: 0.0,
        mean_velocity_mps: latest?.meanVelocityMps || 0.5,
        observed_adjacent_density_avg: density * 0.8,
        zone_area_m2: zone.areaM2,
        safe_capacity_assumption: maxCapacityDens,
        coverage_corrected_density: density * 1.1,
        destination_pressure: 0.0,
        zone: zone.name,
        zone_archetype: 0,
        event: 0,
        schedule_phase: 0,
        palkhi_wave: 0,
        weather: 0,
        temperature_c: latest?.temperatureC || 30.0,
        day_of_week: now.getDay(),
        hour: now.getHours(),
        minute: now.getMinutes(),
        hour_sin: Math.sin(2 * Math.PI * now.getHours() / 24),
        hour_cos: Math.cos(2 * Math.PI * now.getHours() / 24),
        route_day: 1,
        route_completion: 0.5,
        is_destination_zone: 0,
        reporting_coverage: latest?.reportingCoverage || 1.0,
        leader_ping_count: latest?.leaderPingCount || 1,
        observed_anomaly_score: 0.0,
        palkhi_wave_change_5min: 0.0,
        palkhi_wave_change_15min: 0.0
    };
}
