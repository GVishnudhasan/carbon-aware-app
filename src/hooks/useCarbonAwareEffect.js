import { useEffect, useRef } from 'react';
import { useCarbonIntensity } from './useCarbonIntensity';
import { CARBON_LEVELS } from '../services/carbonApi';

export const useCarbonAwareEffect = ({ whenClean, whenModerate, whenDirty }) => {
    const { level } = useCarbonIntensity();
    const savedHandlers = useRef({ whenClean, whenModerate, whenDirty });

    // Keep handlers fresh without triggering effect
    useEffect(() => {
        savedHandlers.current = { whenClean, whenModerate, whenDirty };
    }, [whenClean, whenModerate, whenDirty]);

    useEffect(() => {
        const handlers = savedHandlers.current;

        if (level === CARBON_LEVELS.CLEAN && handlers.whenClean) {
            handlers.whenClean();
        } else if (level === CARBON_LEVELS.DIRTY && handlers.whenDirty) {
            handlers.whenDirty();
        } else if (level === CARBON_LEVELS.MODERATE) {
            // Fallback: Use moderate if exists, else try clean (slower?) or just ignore
            if (handlers.whenModerate) {
                handlers.whenModerate();
            } else if (handlers.whenClean) {
                handlers.whenClean(); // Optional: fallback to clean behavior if moderate not specified? 
                // Or maybe moderate should be distinct. 
                // For this demo, let's strictly call moderate if present.
            }
        }
    }, [level]); // Only re-run when level changes
};
