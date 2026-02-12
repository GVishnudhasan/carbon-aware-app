import React from 'react';
import { useCarbonContext } from '../../context/CarbonContext';
import { THRESHOLDS } from '../../services/carbonApi';

/**
 * CarbonSlider - Premium slider for controlling carbon intensity in simulation mode
 * 
 * Features gradient track, glowing thumb, and responsive styling
 */
export const CarbonSlider = () => {
    const { mode, intensity, setSimulationValue, level } = useCarbonContext();
    const isSimulated = mode === 'simulated';

    const handleChange = (e) => {
        setSimulationValue(Number(e.target.value));
    };

    const getThemeColor = () => {
        if (intensity < THRESHOLDS.CLEAN) return 'var(--color-neon-green)';
        if (intensity > THRESHOLDS.DIRTY) return 'var(--color-neon-red)';
        return 'var(--color-neon-yellow)';
    };

    const themeColor = getThemeColor();
    const progressPercent = (intensity / 600) * 100;

    return (
        <div className={!isSimulated ? 'opacity-50' : ''}>
            {/* Header Row */}
            <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-muted font-medium uppercase tracking-wider">
                    Grid Intensity
                </span>
                <div className="flex items-center gap-2">
                    <span
                        className="text-2xl font-bold font-mono"
                        style={{ color: themeColor }}
                    >
                        {intensity}
                    </span>
                    <span className="text-xs text-muted">gCO₂/kWh</span>
                </div>
            </div>

            {/* Slider Track */}
            <div className="relative py-2">
                <input
                    type="range"
                    min="0"
                    max="600"
                    value={intensity}
                    onChange={handleChange}
                    disabled={!isSimulated}
                    className="custom-range w-full"
                    style={{
                        '--theme-color': themeColor,
                    }}
                />

                {/* Glow indicator below thumb position */}
                <div
                    className="absolute bottom-0 h-1 rounded-full transition-all duration-300"
                    style={{
                        left: 0,
                        width: `${progressPercent}%`,
                        background: `linear-gradient(90deg, var(--color-neon-green), ${themeColor})`,
                        boxShadow: `0 0 10px ${themeColor}, 0 0 20px ${themeColor}50`,
                        opacity: isSimulated ? 1 : 0.3,
                    }}
                />
            </div>

            {/* Labels Row */}
            <div className="flex justify-between text-xs text-muted font-mono uppercase mt-1">
                <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-neon-green)' }} />
                    Clean (0)
                </span>
                <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-neon-yellow)' }} />
                    Moderate
                </span>
                <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-neon-red)' }} />
                    Dirty (600)
                </span>
            </div>

            {/* Disabled message */}
            {!isSimulated && (
                <div
                    className="text-center text-xs mt-3 py-2 rounded-lg font-medium"
                    style={{
                        color: 'var(--color-neon-yellow)',
                        background: 'rgba(255,221,0,0.1)',
                        border: '1px solid rgba(255,221,0,0.2)',
                    }}
                >
                    Switch to Simulation Mode to control intensity
                </div>
            )}
        </div>
    );
};

export default CarbonSlider;
