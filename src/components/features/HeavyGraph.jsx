import React, { useState, useEffect } from 'react';
import { useCarbonIntensity } from '../../hooks/useCarbonIntensity';
import { useCarbonAwareEffect } from '../../hooks/useCarbonAwareEffect';
import { Card } from '../ui/Card';
import { Activity, PauseCircle } from 'lucide-react';
import clsx from 'clsx';

export const HeavyGraph = () => {
    const { isDirty, isClean } = useCarbonIntensity();
    const [dataPoints, setDataPoints] = useState([]);
    const [computing, setComputing] = useState(false);

    useCarbonAwareEffect({
        whenClean: () => setComputing(true),
        whenDirty: () => setComputing(false)
    });

    useEffect(() => {
        let interval;
        if (computing || (!isDirty)) {
            interval = setInterval(() => {
                setDataPoints(prev => {
                    const next = [...prev, Math.random() * 100];
                    if (next.length > 20) next.shift();
                    return next;
                });
            }, 500);
        }
        return () => clearInterval(interval);
    }, [computing, isDirty]);

    return (
        <Card title="Data Computation" className="min-h-[250px] flex flex-col relative overflow-hidden">

            <div className="flex items-end justify-between gap-1 h-32 w-full mt-4 p-2 relative" style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                {dataPoints.map((h, i) => (
                    <div
                        key={i}
                        className="w-full rounded-t transition-all duration-300"
                        style={{
                            height: `${h}%`,
                            background: isClean ? 'rgba(74, 222, 128, 0.5)' : 'rgba(250, 204, 21, 0.5)'
                        }}
                    />
                ))}

                {isDirty && (
                    <div className="flex-col items-center justify-center text-center p-4 flex" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', borderRadius: '8px', border: '1px solid var(--color-red-dim)' }}>
                        <PauseCircle style={{ color: 'var(--color-red)' }} size={32} />
                        <h4 style={{ color: 'var(--color-red)', fontWeight: 'bold', margin: '4px 0' }}>Computation Paused</h4>
                        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>
                            High grid intensity usage. Suspended.
                        </p>
                    </div>
                )}
            </div>

            <div className="mt-4 flex items-center gap-4">
                <div style={{ padding: '8px', borderRadius: '50%', background: isDirty ? '#333' : 'rgba(74, 222, 128, 0.2)', color: isDirty ? '#777' : 'var(--color-green)' }}>
                    <Activity size={18} />
                </div>
                <div>
                    <p className="text-sm font-medium" style={{ color: 'white' }}>
                        {isDirty ? 'AI Models Suspended' : 'Real-time Analytics'}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                        {isDirty ? 'Waiting for greener grid...' : 'Processing stream...'}
                    </p>
                </div>
            </div>
        </Card>
    );
};
