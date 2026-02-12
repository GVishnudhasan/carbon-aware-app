import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchLiveIntensity, getSimulatedIntensity, CARBON_LEVELS, detectUserZone } from '../services/carbonApi';

const CarbonContext = createContext(null);

export const CarbonProvider = ({ children }) => {
    const [mode, setMode] = useState('simulated'); // 'live' | 'simulated'
    const [intensityData, setIntensityData] = useState(getSimulatedIntensity(50)); // Default Clean
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [detectedRegion, setDetectedRegion] = useState(null);

    // Detect user's region on mount
    useEffect(() => {
        const detectRegion = async () => {
            try {
                const zoneInfo = await detectUserZone();
                setDetectedRegion(zoneInfo);
                console.log('Detected region:', zoneInfo);
            } catch (err) {
                console.warn('Failed to detect region:', err);
            }
        };
        detectRegion();
    }, []);

    // Poll for live data
    useEffect(() => {
        let intervalId;

        const loadLiveData = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchLiveIntensity(); // Zone auto-detected
                setIntensityData(data);
                // Update detected region from live data
                if (data.region) {
                    setDetectedRegion({ zone: data.zone, region: data.region });
                }
            } catch (err) {
                setError(err.message);
                // Don't overwrite data if it fails, maybe mock fallback is handled in service
            } finally {
                setLoading(false);
            }
        };

        if (mode === 'live') {
            loadLiveData();
            intervalId = setInterval(loadLiveData, 60000); // Poll every 1 min
        }

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [mode]);

    // Handle Simulation Slider
    const setSimulationValue = useCallback((value) => {
        if (mode !== 'simulated') return;
        setIntensityData(getSimulatedIntensity(value, detectedRegion?.region || 'Simulation'));
    }, [mode, detectedRegion]);

    const toggleMode = useCallback(() => {
        setMode(prev => prev === 'live' ? 'simulated' : 'live');
    }, []);

    const value = {
        ...intensityData,
        mode,
        loading,
        error,
        toggleMode,
        setSimulationValue,
        detectedRegion,
        isClean: intensityData.level === CARBON_LEVELS.CLEAN,
        isModerate: intensityData.level === CARBON_LEVELS.MODERATE,
        isDirty: intensityData.level === CARBON_LEVELS.DIRTY
    };

    return (
        <CarbonContext.Provider value={value}>
            {children}
        </CarbonContext.Provider>
    );
};

export const useCarbonContext = () => {
    const context = useContext(CarbonContext);
    if (!context) {
        throw new Error('useCarbonContext must be used within a CarbonProvider');
    }
    return context;
};
