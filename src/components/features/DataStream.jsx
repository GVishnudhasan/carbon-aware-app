import React, { useState, useEffect, useRef } from 'react';
import { useCarbonIntensity } from '../../hooks/useCarbonIntensity';
import { useCarbonAwareEffect } from '../../hooks/useCarbonAwareEffect';
import clsx from 'clsx';
import { Activity, Database, Lock, Zap } from 'lucide-react';

/**
 * DataStream - Visualizes a high-speed data processing stream
 * 
 * Clean mode: Rapid hash generation, glowing effects
 * Dirty mode: Frozen with dramatic PAUSED overlay
 */
export const DataStream = () => {
    const { isClean, isDirty, level } = useCarbonIntensity();
    const [hashes, setHashes] = useState([]);
    const [processedCount, setProcessedCount] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [bytesProcessed, setBytesProcessed] = useState(0);

    // Generate random hex string
    const generateHash = () => Math.random().toString(16).substr(2, 16).toUpperCase();

    useCarbonAwareEffect({
        whenClean: () => setIsPaused(false),
        whenModerate: () => setIsPaused(false),
        whenDirty: () => setIsPaused(true),
    });

    useEffect(() => {
        let interval;
        if (!isPaused && !isDirty) {
            // Speed varies by cleanliness
            const speed = isClean ? 40 : 150;
            interval = setInterval(() => {
                setHashes(prev => {
                    const next = [{ hash: generateHash(), id: Date.now() }, ...prev].slice(0, 10);
                    return next;
                });
                setProcessedCount(c => c + 1);
                setBytesProcessed(b => b + (isClean ? 2048 : 512));
            }, speed);
        }
        return () => clearInterval(interval);
    }, [isPaused, isDirty, isClean]);

    const themeColor = isDirty ? 'var(--color-neon-red)' : (isClean ? 'var(--color-neon-green)' : 'var(--color-neon-yellow)');
    const formatBytes = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
    };

    return (
        <div className="glass-panel rounded-xl p-4 h-full relative overflow-hidden flex flex-col font-mono text-xs">
            {/* Header */}
            <div className="flex justify-between items-center mb-3 pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="flex items-center gap-2">
                    <div
                        className={clsx("p-2 rounded-lg", !isPaused && "animate-pulse-glow")}
                        style={{ background: `${themeColor}20` }}
                    >
                        <Database size={16} style={{ color: themeColor }} />
                    </div>
                    <div>
                        <span className="font-bold text-sm" style={{ color: themeColor }}>DATA STREAM</span>
                        <p className="text-muted text-xs">Live Processing</p>
                    </div>
                </div>
                <div
                    className={clsx("px-2 py-1 rounded text-xs font-bold", isPaused && "blink")}
                    style={{
                        background: isPaused ? 'rgba(255,51,85,0.2)' : 'rgba(0,255,157,0.2)',
                        color: isPaused ? 'var(--color-neon-red)' : 'var(--color-neon-green)',
                    }}
                >
                    {isPaused ? '● OFFLINE' : '● STREAMING'}
                </div>
            </div>

            {/* Data Rows */}
            <div className="flex-1 relative overflow-hidden">
                <div className="space-y-1">
                    {hashes.map((item, i) => (
                        <div
                            key={item.id}
                            className="flex justify-between items-center py-1 px-2 rounded animate-slide-in"
                            style={{
                                background: i === 0 ? `${themeColor}15` : 'transparent',
                                opacity: 1 - (i * 0.08),
                                borderLeft: i === 0 ? `2px solid ${themeColor}` : 'none',
                            }}
                        >
                            <span className="text-muted">BLOCK_{String(processedCount - i).padStart(5, '0')}</span>
                            <span
                                className={clsx(i === 0 && "text-glow")}
                                style={{ color: themeColor, fontFamily: 'JetBrains Mono, monospace' }}
                            >
                                {item.hash}
                            </span>
                        </div>
                    ))}
                    {/* Empty rows for visual consistency */}
                    {Array(Math.max(0, 6 - hashes.length)).fill(0).map((_, i) => (
                        <div
                            key={`empty-${i}`}
                            className="flex justify-between items-center py-1 px-2 rounded"
                            style={{ opacity: 0.3 }}
                        >
                            <span className="text-muted">BLOCK_-----</span>
                            <span className="text-muted">----------------</span>
                        </div>
                    ))}
                </div>

                {/* Paused Overlay */}
                {isPaused && (
                    <div
                        className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-sm rounded-lg z-10"
                        style={{
                            background: 'rgba(0,0,0,0.9)',
                            border: '1px solid rgba(255,51,85,0.3)',
                        }}
                    >
                        <Lock size={28} className="text-neon-red mb-2 glitch-anim" />
                        <span className="text-neon-red font-bold text-base glitch-anim">STREAM PAUSED</span>
                        <span className="text-xs text-muted mt-1">Grid intensity critical</span>
                        <div className="flex items-center gap-2 mt-3">
                            <div className="w-2 h-2 rounded-full bg-red-500 blink" style={{ background: 'var(--color-neon-red)' }} />
                            <span className="text-xs" style={{ color: 'rgba(255,51,85,0.8)' }}>
                                Conserving resources...
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Stats */}
            <div className="mt-3 pt-2 flex justify-between items-center" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="flex items-center gap-1 text-muted">
                    <Activity size={12} />
                    <span>{processedCount} blocks</span>
                </div>
                <div className="flex items-center gap-1" style={{ color: themeColor }}>
                    <Zap size={12} />
                    <span className="font-bold">{formatBytes(bytesProcessed)}</span>
                </div>
            </div>
        </div>
    );
};

export default DataStream;
