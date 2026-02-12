import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useCarbonIntensity } from '../../hooks/useCarbonIntensity';
import { useCarbonAwareEffect } from '../../hooks/useCarbonAwareEffect';
import { Cpu, Pause, Play, Zap, TrendingUp } from 'lucide-react';
import clsx from 'clsx';

/**
 * HeavyCompute - Demonstrates actual CPU-intensive work
 * 
 * When grid is CLEAN: Performs real matrix calculations, shows activity
 * When grid is DIRTY: Pauses computation, shows suspended state
 * 
 * The visual difference should be immediately obvious!
 */
export const HeavyCompute = () => {
    const { isClean, isDirty, level } = useCarbonIntensity();
    const [isPaused, setIsPaused] = useState(false);
    const [computeBlocks, setComputeBlocks] = useState([]);
    const [cycleCount, setCycleCount] = useState(0);
    const [currentLoad, setCurrentLoad] = useState(0);
    const animationRef = useRef();
    const lastTimeRef = useRef(0);

    // Pause/resume based on carbon intensity
    useCarbonAwareEffect({
        whenClean: () => setIsPaused(false),
        whenModerate: () => setIsPaused(false),
        whenDirty: () => setIsPaused(true),
    });

    // Simulate heavy computation - matrix operations
    const doHeavyWork = useCallback(() => {
        const size = isClean ? 80 : 40; // Larger matrix when clean
        const matrix = [];

        // Create and multiply matrices (actual CPU work)
        for (let i = 0; i < size; i++) {
            matrix[i] = [];
            for (let j = 0; j < size; j++) {
                let sum = 0;
                for (let k = 0; k < size; k++) {
                    sum += Math.sin(i * k) * Math.cos(j * k);
                }
                matrix[i][j] = sum;
            }
        }

        return matrix.length * matrix[0].length;
    }, [isClean]);

    // Main computation loop
    useEffect(() => {
        if (isPaused) {
            setCurrentLoad(0);
            return;
        }

        let frameId;
        const maxBlocks = 12;

        const compute = (timestamp) => {
            const delta = timestamp - lastTimeRef.current;

            // Run computation based on intensity
            const interval = isClean ? 80 : 200; // Faster when clean

            if (delta > interval) {
                lastTimeRef.current = timestamp;

                // Do actual heavy work
                const operations = doHeavyWork();

                // Update visual blocks
                setComputeBlocks(prev => {
                    const newBlock = {
                        id: Date.now(),
                        progress: Math.random() * 100,
                        color: isClean ? '#00ff9d' : '#ffdd00',
                    };
                    const next = [newBlock, ...prev].slice(0, maxBlocks);
                    return next;
                });

                setCycleCount(c => c + 1);
                setCurrentLoad(Math.min(100, (operations / 6400) * 100));
            }

            frameId = requestAnimationFrame(compute);
        };

        frameId = requestAnimationFrame(compute);
        return () => cancelAnimationFrame(frameId);
    }, [isPaused, isClean, doHeavyWork]);

    const themeColor = isDirty ? 'var(--color-neon-red)' : (isClean ? 'var(--color-neon-green)' : 'var(--color-neon-yellow)');

    return (
        <div className="glass-panel rounded-xl p-4 h-full flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between mb-3 pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="flex items-center gap-2">
                    <div
                        className={clsx("p-2 rounded-lg", !isPaused && "animate-pulse-glow")}
                        style={{
                            background: `${themeColor}20`,
                            boxShadow: isPaused ? 'none' : `0 0 20px ${themeColor}40`,
                        }}
                    >
                        <Cpu size={18} style={{ color: themeColor }} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm" style={{ color: themeColor }}>
                            COMPUTE ENGINE
                        </h3>
                        <p className="text-xs text-muted">Matrix Operations</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span
                        className={clsx("text-xs font-mono px-2 py-1 rounded", isPaused && "blink")}
                        style={{
                            background: isPaused ? 'rgba(255,51,85,0.2)' : 'rgba(0,255,157,0.2)',
                            color: isPaused ? 'var(--color-neon-red)' : 'var(--color-neon-green)',
                        }}
                    >
                        {isPaused ? 'SUSPENDED' : 'ACTIVE'}
                    </span>
                </div>
            </div>

            {/* Compute Blocks Visualization */}
            <div className="flex-1 relative">
                <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                    {computeBlocks.map((block, i) => (
                        <div
                            key={block.id}
                            className="rounded transition-all duration-300"
                            style={{
                                height: '24px',
                                background: `linear-gradient(90deg, ${block.color}40 0%, ${block.color}10 ${block.progress}%, transparent ${block.progress}%)`,
                                border: `1px solid ${block.color}30`,
                                opacity: 1 - (i * 0.06),
                                animation: !isPaused ? 'pulse-scale 0.5s ease-in-out' : 'none',
                            }}
                        />
                    ))}
                    {/* Empty placeholder blocks */}
                    {Array(Math.max(0, 12 - computeBlocks.length)).fill(0).map((_, i) => (
                        <div
                            key={`empty-${i}`}
                            className="rounded"
                            style={{
                                height: '24px',
                                background: 'rgba(255,255,255,0.03)',
                                border: '1px solid rgba(255,255,255,0.05)',
                            }}
                        />
                    ))}
                </div>

                {/* Paused Overlay */}
                {isPaused && (
                    <div
                        className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-sm rounded-lg"
                        style={{
                            background: 'rgba(0,0,0,0.85)',
                            border: '1px solid rgba(255,51,85,0.3)',
                        }}
                    >
                        <Pause size={32} className="text-neon-red mb-2 glitch-anim" />
                        <span className="text-neon-red font-bold text-lg">COMPUTATION PAUSED</span>
                        <span className="text-xs text-muted mt-1">High grid carbon intensity</span>
                        <div className="flex items-center gap-1 mt-3 text-xs" style={{ color: 'rgba(255,51,85,0.7)' }}>
                            <Zap size={12} />
                            <span>Waiting for cleaner energy...</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Stats Footer */}
            <div className="mt-3 pt-2 flex justify-between items-center text-xs" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                        <TrendingUp size={12} style={{ color: themeColor }} />
                        <span className="text-muted">Cycles:</span>
                        <span className="font-mono font-bold" style={{ color: themeColor }}>{cycleCount}</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-muted">Load:</span>
                    <div className="metric-bar" style={{ width: '60px' }}>
                        <div
                            className="metric-bar-fill"
                            style={{
                                width: `${currentLoad}%`,
                                background: themeColor,
                            }}
                        />
                    </div>
                    <span className="font-mono" style={{ color: themeColor }}>{Math.round(currentLoad)}%</span>
                </div>
            </div>
        </div>
    );
};

export default HeavyCompute;
