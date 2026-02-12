import { useCarbonContext } from '../context/CarbonContext';

export const useCarbonIntensity = () => {
    const context = useCarbonContext();
    return {
        ...context // Return all properties from context including intensity, level, source, region, detectedRegion, etc.
    };
};
