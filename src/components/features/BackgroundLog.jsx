import React, { useState, useEffect } from 'react';
import { useCarbonIntensity } from '../../hooks/useCarbonIntensity';
import { useCarbonThrottle } from '../../hooks/useCarbonThrottle';
import { Terminal, CheckCircle2, Clock, Wifi, WifiOff } from 'lucide-react';
import clsx from 'clsx';

/**
 * BackgroundLog - System activity log that throttles based on carbon intensity
 */
export const BackgroundLog = () => {
    const { intensity, isDirty, isClean, level } = useCarbonIntensity();
    const [logs, setLogs] = useState([]);

    const addLog = useCarbonThrottle((msg, type = 'info') => {
        setLogs(prev => [{
            time: new Date().toLocaleTimeString(),
            msg,
            type,
            id: Date.now(),
        }, ...prev].slice(0, 6));
    }, { cleanRate: 2000, dirtyRate: 10000 });

    // Initial logs
    useEffect(() => {
        setLogs([{
            time: new Date().toLocaleTimeString(),
            msg: 'System initialized',
            type: 'success',
            id: Date.now(),
        }]);
    }, []);

    // Periodic sync simulation
    useEffect(() => {
        if (isDirty) return;

        const interval = setInterval(() => {
            const messages = [
                'Syncing user preferences...',
                'Caching assets...',
                'Updating analytics...',
                'Prefetching data...',
                'Background task complete',
            ];
            addLog(messages[Math.floor(Math.random() * messages.length)], 'info');
        }, isClean ? 2000 : 4000);

        return () => clearInterval(interval);
    }, [isDirty, isClean, addLog, intensity]);

    // State change notifications
    useEffect(() => {
        if (isDirty) {
            setLogs(prev => [{
                time: new Date().toLocaleTimeString(),
                msg: '⏸ Background sync PAUSED',
                type: 'warning',
                id: Date.now(),
            }, ...prev].slice(0, 6));
        } else {
            setLogs(prev => [{
                time: new Date().toLocaleTimeString(),
                msg: '▶ Background sync RESUMED',
                type: 'success',
                id: Date.now(),
            }, ...prev].slice(0, 6));
        }
    }, [isDirty]);

    const themeColor = isDirty ? 'var(--color-neon-red)' : (isClean ? 'var(--color-neon-green)' : 'var(--color-neon-yellow)');

    const getLogColor = (type) => {
        switch (type) {
            case 'warning': return 'var(--color-neon-red)';
            case 'success': return 'var(--color-neon-green)';
            default: return 'var(--color-text-muted)';
        }
    };

    return (
        <div className="glass-panel rounded-xl p-4 h-full flex flex-col font-mono text-xs">
            {/* Header */}
            <div className="flex justify-between items-center mb-3 pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="flex items-center gap-2">
                    <div
                        className="p-2 rounded-lg"
                        style={{ background: `${themeColor}20` }}
                    >
                        <Terminal size={16} style={{ color: themeColor }} />
                    </div>
                    <div>
                        <span className="font-bold text-sm" style={{ color: themeColor }}>SYSTEM LOG</span>
                        <p className="text-muted text-xs">Background Tasks</p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    {isDirty ? (
                        <WifiOff size={14} className="text-neon-red" />
                    ) : (
                        <Wifi size={14} className={clsx("text-neon-green", !isDirty && "animate-pulse-glow")} />
                    )}
                </div>
            </div>

            {/* Log Entries */}
            <div className="flex-1 overflow-hidden flex flex-col gap-1">
                {logs.map((log, i) => (
                    <div
                        key={log.id}
                        className="flex items-start gap-2 py-1 animate-slide-in"
                        style={{
                            opacity: 1 - (i * 0.12),
                            borderBottom: '1px solid rgba(255,255,255,0.03)',
                        }}
                    >
                        <span className="text-muted shrink-0">[{log.time}]</span>
                        <span style={{ color: getLogColor(log.type) }}>{log.msg}</span>
                    </div>
                ))}
                {logs.length === 0 && (
                    <span className="text-muted italic">No activity...</span>
                )}
            </div>

            {/* Footer Status */}
            <div
                className="mt-3 pt-2 flex justify-between items-center"
                style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}
            >
                <div className="flex items-center gap-2">
                    {isDirty ? (
                        <Clock size={12} className="text-neon-red" />
                    ) : (
                        <CheckCircle2 size={12} className="text-neon-green" />
                    )}
                    <span className="text-muted">Status:</span>
                </div>
                <span
                    className={clsx("font-bold", isDirty && "blink")}
                    style={{ color: themeColor }}
                >
                    {isDirty ? 'SUSPENDED' : 'ACTIVE'}
                </span>
            </div>
        </div>
    );
};

export default BackgroundLog;
