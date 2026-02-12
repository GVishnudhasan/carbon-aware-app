import React from 'react';
import { useCarbonContext } from '../../context/CarbonContext';
import { Radio, Wifi, Sliders } from 'lucide-react';
import clsx from 'clsx';

/**
 * ModeToggle - Switch between Live API and Simulation modes
 */
export const ModeToggle = () => {
    const { mode, toggleMode, loading, error } = useCarbonContext();
    const isLive = mode === 'live';

    return (
        <div className="flex items-center justify-center gap-4">
            {/* Simulation Mode Button */}
            <button
                onClick={() => !isLive || toggleMode()}
                className={clsx(
                    "flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-300",
                    !isLive
                        ? "bg-white/10 border-2"
                        : "bg-transparent border border-white/20 hover:bg-white/5"
                )}
                style={{
                    borderColor: !isLive ? 'var(--color-neon-blue)' : undefined,
                    color: !isLive ? 'var(--color-neon-blue)' : 'var(--color-text-muted)',
                    boxShadow: !isLive ? '0 0 20px var(--color-neon-blue-dim)' : 'none',
                }}
            >
                <Sliders size={16} />
                <span>Simulation</span>
                {!isLive && <span className="w-2 h-2 rounded-full bg-neon-blue animate-pulse-glow" style={{ background: 'var(--color-neon-blue)' }} />}
            </button>

            {/* Toggle Switch */}
            <button
                onClick={toggleMode}
                className="relative w-14 h-7 rounded-full transition-all duration-300"
                style={{
                    background: isLive ? 'var(--color-neon-green-dim)' : 'rgba(255,255,255,0.1)',
                    border: `1px solid ${isLive ? 'var(--color-neon-green)' : 'rgba(255,255,255,0.2)'}`,
                }}
            >
                <div
                    className="absolute top-0.5 w-6 h-6 rounded-full transition-all duration-300 flex items-center justify-center"
                    style={{
                        left: isLive ? 'calc(100% - 26px)' : '2px',
                        background: isLive ? 'var(--color-neon-green)' : 'rgba(255,255,255,0.5)',
                        boxShadow: isLive ? '0 0 10px var(--color-neon-green)' : 'none',
                    }}
                >
                    {isLive ? <Wifi size={12} color="#000" /> : <Sliders size={12} />}
                </div>
            </button>

            {/* Live Mode Button */}
            <button
                onClick={() => isLive || toggleMode()}
                className={clsx(
                    "flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-300",
                    isLive
                        ? "bg-white/10 border-2"
                        : "bg-transparent border border-white/20 hover:bg-white/5"
                )}
                style={{
                    borderColor: isLive ? 'var(--color-neon-green)' : undefined,
                    color: isLive ? 'var(--color-neon-green)' : 'var(--color-text-muted)',
                    boxShadow: isLive ? '0 0 20px var(--color-neon-green-dim)' : 'none',
                }}
            >
                <Radio size={16} className={clsx(isLive && loading && "animate-spin")} />
                <span>Live Grid</span>
                {isLive && <span className="w-2 h-2 rounded-full animate-pulse-glow" style={{ background: 'var(--color-neon-green)' }} />}
            </button>

            {/* Error indicator */}
            {error && isLive && (
                <div
                    className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded"
                    style={{
                        background: 'rgba(255,51,85,0.2)',
                        color: 'var(--color-neon-red)',
                    }}
                >
                    API Error - Using fallback
                </div>
            )}
        </div>
    );
};

export default ModeToggle;
