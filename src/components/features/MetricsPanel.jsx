import React, { useState, useEffect, useRef } from 'react';
import { useCarbonIntensity } from '../../hooks/useCarbonIntensity';
import { Activity, Gauge, Zap, Cpu } from 'lucide-react';
import clsx from 'clsx';

/**
 * MetricsPanel - Real-time performance metrics
 * 
 * Shows:
 * - FPS counter (demonstrates real frame rate difference)
 * - CPU activity indicator
 * - Energy impact heuristic
 */
export const MetricsPanel = () => {
    const { intensity, level, isClean, isDirty } = useCarbonIntensity();
    const [fps, setFps] = useState(60);
    const [cpuLoad, setCpuLoad] = useState(0);
    const frameCount = useRef(0);
    const lastTime = useRef(performance.now());

    // Calculate actual FPS
    useEffect(() => {
        let animId;

        const measureFps = () => {
            frameCount.current++;
            const now = performance.now();
            const delta = now - lastTime.current;

            if (delta >= 1000) {
                setFps(Math.round((frameCount.current * 1000) / delta));
                frameCount.current = 0;
                lastTime.current = now;
            }

            animId = requestAnimationFrame(measureFps);
        };

        animId = requestAnimationFrame(measureFps);
        return () => cancelAnimationFrame(animId);
    }, []);

    // Simulate CPU load based on carbon state
    useEffect(() => {
        const targetLoad = isDirty ? 15 : (isClean ? 85 : 50);
        const interval = setInterval(() => {
            setCpuLoad(prev => {
                const diff = targetLoad - prev;
                return prev + diff * 0.1 + (Math.random() - 0.5) * 5;
            });
        }, 100);
        return () => clearInterval(interval);
    }, [isDirty, isClean]);

    // Energy impact heuristic (simplified)
    const energyImpact = Math.round((cpuLoad / 100) * (intensity / 600) * 100);

    const themeColor = isDirty ? 'var(--color-neon-red)' : (isClean ? 'var(--color-neon-green)' : 'var(--color-neon-yellow)');
    const fpsColor = fps > 45 ? 'var(--color-neon-green)' : fps > 25 ? 'var(--color-neon-yellow)' : 'var(--color-neon-red)';

    return (
        <div className="glass-panel rounded-xl p-3 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                <Gauge size={12} />
                System Metrics
            </div>

            {/* FPS Meter */}
            <div className="flex items-center gap-3">
                <div
                    className={clsx("p-1.5 rounded-lg", fps > 30 && "animate-pulse-glow")}
                    style={{ background: `${fpsColor}20` }}
                >
                    <Activity size={14} style={{ color: fpsColor }} />
                </div>
                <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted">Frame Rate</span>
                        <span className="font-mono font-bold" style={{ color: fpsColor }}>
                            {fps} FPS
                        </span>
                    </div>
                    <div className="metric-bar">
                        <div
                            className="metric-bar-fill"
                            style={{
                                width: `${(fps / 60) * 100}%`,
                                background: fpsColor,
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* CPU Activity */}
            <div className="flex items-center gap-3">
                <div
                    className="p-1.5 rounded-lg"
                    style={{ background: `${themeColor}20` }}
                >
                    <Cpu size={14} style={{ color: themeColor }} />
                </div>
                <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted">CPU Activity</span>
                        <span className="font-mono font-bold" style={{ color: themeColor }}>
                            {Math.round(cpuLoad)}%
                        </span>
                    </div>
                    <div className="metric-bar">
                        <div
                            className="metric-bar-fill"
                            style={{
                                width: `${Math.max(0, Math.min(100, cpuLoad))}%`,
                                background: themeColor,
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Energy Impact */}
            <div className="flex items-center gap-3">
                <div
                    className="p-1.5 rounded-lg"
                    style={{
                        background: energyImpact > 50 ? 'rgba(255,51,85,0.2)' : 'rgba(0,255,157,0.2)'
                    }}
                >
                    <Zap size={14} style={{ color: energyImpact > 50 ? 'var(--color-neon-red)' : 'var(--color-neon-green)' }} />
                </div>
                <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted">Energy Impact</span>
                        <span
                            className="font-mono font-bold"
                            style={{
                                color: energyImpact > 50 ? 'var(--color-neon-red)' : 'var(--color-neon-green)'
                            }}
                        >
                            {energyImpact > 50 ? 'HIGH' : 'LOW'}
                        </span>
                    </div>
                    <div className="metric-bar">
                        <div
                            className="metric-bar-fill"
                            style={{
                                width: `${Math.min(100, energyImpact)}%`,
                                background: energyImpact > 50 ? 'var(--color-neon-red)' : 'var(--color-neon-green)',
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Status Badge */}
            <div
                className="text-center text-xs py-2 rounded-lg font-bold uppercase tracking-wider"
                style={{
                    background: `${themeColor}15`,
                    color: themeColor,
                    border: `1px solid ${themeColor}30`,
                }}
            >
                {isDirty ? '⚡ Reducing Load' : isClean ? '🌿 Optimal Performance' : '⚖️ Balanced Mode'}
            </div>
        </div>
    );
};

export default MetricsPanel;
