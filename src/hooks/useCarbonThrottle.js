import { useCallback, useRef } from 'react';
import { useCarbonIntensity } from './useCarbonIntensity';

export const useCarbonThrottle = (callback, { cleanRate = 0, dirtyRate = 1000 }) => {
    const { isDirty, isModerate } = useCarbonIntensity();
    const lastRun = useRef(0);

    // Calculate delay based on intensity
    // clean: 0 (or cleanRate), dirty: dirtyRate
    // moderate: average or specific? Let's interpolate or use dirtyRate/2
    const delay = isDirty ? dirtyRate : (isModerate ? (dirtyRate + cleanRate) / 2 : cleanRate);

    return useCallback((...args) => {
        const now = Date.now();
        if (now - lastRun.current >= delay) {
            lastRun.current = now;
            callback(...args);
        }
    }, [callback, delay]);
};
