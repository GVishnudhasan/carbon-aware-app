import React from 'react';
import { EnergyOrb } from '../visuals/EnergyOrb';
import { ModeToggle } from '../controls/ModeToggle';
import { CarbonSlider } from '../controls/CarbonSlider';
import { DataStream } from '../features/DataStream';
import { BackgroundLog } from '../features/BackgroundLog';
import { HeavyCompute } from '../features/HeavyCompute';
import { MetricsPanel } from '../features/MetricsPanel';
import { useCarbonIntensity } from '../../hooks/useCarbonIntensity';
import clsx from 'clsx';
import { Zap, Leaf, Activity, Globe } from 'lucide-react';

/**
 * AppLayout - Main application layout with aurora background and carbon-aware UI
 * 
 * The layout adapts dramatically based on carbon intensity:
 * - Aurora background shifts colors
 * - All panels glow with theme color
 * - Visual indicators change throughout
 */
export const AppLayout = () => {
    const { intensity, level, energyMix, isDirty, isClean, mode, lastUpdated, source, region, detectedRegion } = useCarbonIntensity();

    // Dynamic theme colors
    const themeColor = isDirty ? 'var(--color-neon-red)' : (isClean ? 'var(--color-neon-green)' : 'var(--color-neon-yellow)');
    const auroraClass = isDirty ? 'aurora-dirty' : (isClean ? 'aurora-clean' : 'aurora-moderate');

    return (
        <div className="relative w-full h-screen overflow-hidden">
            {/* Aurora Background */}
            <div className={clsx("aurora-bg transition-all duration-1000", auroraClass)} />

            {/* Particle System Layer */}
            <div className="absolute inset-0 z-0 select-none pointer-events-none">
                <EnergyOrb />
            </div>

            {/* Main Content Grid */}
            <main className="relative z-10 h-full p-6 grid grid-cols-12 grid-rows-6 gap-4 pointer-events-none">

                {/* === TOP ROW === */}

                {/* Header - Grid Intensity Display (Top Left) */}
                <div className="col-span-3 row-span-1 pointer-events-auto">
                    <div
                        className="glass-panel p-4 h-full rounded-2xl transition-all duration-500"
                        style={{
                            borderLeft: `3px solid ${themeColor}`,
                            boxShadow: `0 0 30px ${themeColor}20`,
                        }}
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className={clsx("p-3 rounded-xl", !isDirty && "animate-pulse-glow")}
                                style={{
                                    background: `${themeColor}20`,
                                    boxShadow: `0 0 20px ${themeColor}30`,
                                }}
                            >
                                <Zap size={24} style={{ color: themeColor }} />
                            </div>
                            <div>
                                <h1
                                    className={clsx("text-3xl font-bold font-mono transition-all duration-500", !isDirty && "text-glow")}
                                    style={{ color: themeColor }}
                                >
                                    {intensity}
                                </h1>
                                <p className="text-xs text-muted uppercase tracking-wider">
                                    gCO₂/kWh • Grid Intensity
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Center Title & Status (Top Center) */}
                <div className="col-span-6 row-span-1 flex justify-center items-start pt-2">
                    <div className="text-center">
                        <h2 className="text-xs font-mono text-muted tracking-[0.4em] mb-2 uppercase">
                            Carbon-Aware Demo
                        </h2>
                        <div
                            className={clsx(
                                "inline-flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-md transition-all duration-500",
                                !isDirty && "animate-pulse-glow"
                            )}
                            style={{
                                borderColor: themeColor,
                                background: `${themeColor}15`,
                                boxShadow: `0 0 20px ${themeColor}30`,
                            }}
                        >
                            <span
                                className="w-2 h-2 rounded-full"
                                style={{
                                    background: themeColor,
                                    boxShadow: `0 0 10px ${themeColor}`,
                                }}
                            />
                            <span
                                className="text-sm font-bold uppercase tracking-wider"
                                style={{ color: themeColor }}
                            >
                                {level === 'clean' ? '🌿 Clean Grid' : level === 'dirty' ? '⚡ High Carbon' : '⚖️ Moderate'}
                            </span>
                        </div>
                        {mode === 'simulated' && (
                            <p className="text-xs text-muted mt-2 font-mono">SIMULATION MODE</p>
                        )}
                    </div>
                </div>

                {/* Energy Mix (Top Right) */}
                <div className="col-span-3 row-span-1 pointer-events-auto flex justify-end">
                    <div
                        className="glass-panel p-4 rounded-2xl w-full transition-all duration-500"
                        style={{ boxShadow: `0 0 20px ${themeColor}10` }}
                    >
                        <div className="flex items-center gap-2 mb-2 text-muted text-xs uppercase font-bold tracking-wider">
                            <Leaf size={14} style={{ color: themeColor }} />
                            Energy Mix
                        </div>
                        <div className="space-y-1">
                            {Object.entries(energyMix || {}).slice(0, 5).map(([key, val]) => {
                                const isGreen = ['wind', 'solar', 'hydro', 'nuclear'].includes(key);
                                return (
                                    <div key={key} className="flex items-center gap-2 text-xs">
                                        <div className="w-14 text-right text-muted capitalize truncate">{key}</div>
                                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full transition-all duration-1000 rounded-full"
                                                style={{
                                                    width: `${val}%`,
                                                    background: isGreen ? 'var(--color-neon-green)' : 'rgba(255,255,255,0.3)',
                                                    boxShadow: isGreen ? '0 0 10px var(--color-neon-green)' : 'none',
                                                }}
                                            />
                                        </div>
                                        <div className="w-8 font-mono text-right">{val}%</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* === MIDDLE ROWS === */}

                {/* Left Panel - HeavyCompute + DataStream (stacked) */}
                <div className="col-span-3 row-span-4 row-start-2 pointer-events-auto flex flex-col gap-4">
                    <div className="flex-1">
                        <HeavyCompute />
                    </div>
                    <div className="flex-1">
                        <DataStream />
                    </div>
                </div>

                {/* Center - Core Visual Space (Shows Orb behind) */}
                <div className="col-span-6 col-start-4 row-span-3 row-start-2 flex items-center justify-center">
                    {/* Decorative rings */}
                    <div
                        className={clsx(
                            "w-[350px] h-[350px] rounded-full border border-dashed opacity-20 animate-spin-slow transition-all duration-1000"
                        )}
                        style={{
                            borderColor: themeColor,
                            animationDuration: '25s',
                        }}
                    />
                    <div
                        className={clsx(
                            "w-[280px] h-[280px] rounded-full border border-dotted opacity-30 absolute transition-all duration-1000"
                        )}
                        style={{ borderColor: themeColor }}
                    />
                </div>

                {/* Right Panel - BackgroundLog + Metrics */}
                <div className="col-span-3 row-span-4 row-start-2 pointer-events-auto flex flex-col gap-4">
                    <div className="flex-1">
                        <BackgroundLog />
                    </div>
                    <div className="h-auto">
                        <MetricsPanel />
                    </div>
                </div>

                {/* === BOTTOM ROW === */}

                {/* Control Panel (Bottom Center) */}
                <div className="col-span-6 col-start-4 row-span-2 row-start-5 pointer-events-auto flex flex-col items-center justify-end pb-4">
                    <div
                        className="glass-panel px-8 py-6 rounded-2xl w-full max-w-2xl relative transition-all duration-500"
                        style={{
                            boxShadow: `0 0 40px ${themeColor}15`,
                            borderColor: `${themeColor}30`,
                        }}
                    >
                        {/* Label */}
                        <div
                            className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-mono uppercase tracking-wider"
                            style={{
                                background: 'var(--bg-core)',
                                color: themeColor,
                                border: `1px solid ${themeColor}40`,
                            }}
                        >
                            Control Panel
                        </div>

                        <CarbonSlider />
                        <div className="h-4" />
                        <ModeToggle />

                        {/* Footer info */}
                        <div className="mt-4 pt-3 flex justify-between items-center text-xs text-muted" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                            <div className="flex items-center gap-1">
                                <Globe size={12} />
                                <span>Source: {source || 'simulated'}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Activity size={12} />
                                <span>Region: {detectedRegion?.region || region || 'Simulated'}</span>
                            </div>
                        </div>
                    </div>
                </div>

            </main>

            {/* Scanline Overlay for CRT effect */}
            <div className="absolute inset-0 pointer-events-none z-50 bg-scanlines opacity-5" />
        </div>
    );
};

export default AppLayout;
