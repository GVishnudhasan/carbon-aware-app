import React from 'react';
import { useCarbonIntensity } from '../../hooks/useCarbonIntensity';
import clsx from 'clsx';
import { Card } from '../ui/Card';

export const Pulse = () => {
    const { level, isClean, isDirty } = useCarbonIntensity();

    return (
        <Card title="Adaptive Animation" className="relative overflow-hidden flex flex-col items-center justify-center min-h-[250px]">
            <div className="relative flex items-center justify-center">
                {/* The visual pulse */}
                <div className={clsx("pulse", level)}></div>

                {/* Core circle */}
                <div className={clsx("status-ring", level)}>
                    {isDirty ? '15 FPS' : '60 FPS'}
                </div>
            </div>

            <div className="mt-8 text-center" style={{ zIndex: 10, maxWidth: '80%' }}>
                <p className="text-sm font-medium" style={{ color: 'var(--color-text-main)', marginBottom: '4px' }}>
                    {isDirty ? "Low Power Mode" : "High Performance"}
                </p>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                    {isDirty
                        ? "Reducing GPU load by throttling animation frame rate."
                        : "Grid is clean. Full smooth animations enabled."}
                </p>
            </div>
        </Card>
    );
};
