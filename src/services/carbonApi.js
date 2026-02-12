// Constants for Carbon Levels
export const CARBON_LEVELS = {
  CLEAN: "clean", // < 100
  MODERATE: "moderate", // 100 - 300
  DIRTY: "dirty", // > 300
};

export const THRESHOLDS = {
  CLEAN: 100,
  DIRTY: 300,
};

// Electricity Maps zone codes for different regions
// Full list: https://api.electricitymap.org/v3/zones
const ZONE_MAPPINGS = {
  // India regions
  'IN-SO': 'IN-SO',  // Southern India (default fallback)
  'IN-NO': 'IN-NO',  // Northern India
  'IN-EA': 'IN-EA',  // Eastern India
  'IN-WE': 'IN-WE',  // Western India
  'IN-NE': 'IN-NE',  // Northeastern India
  // Other major regions
  'GB': 'GB',        // Great Britain
  'DE': 'DE',        // Germany
  'FR': 'FR',        // France
  'US-CAL-CISO': 'US-CAL-CISO', // California
  'US-NY-NYIS': 'US-NY-NYIS',   // New York
};

const DEFAULT_ZONE = 'IN-SO'; // Southern India as fallback

// Mock data for fallback / simulation
const MOCK_ENERGY_MIX = {
  clean: {
    wind: 45,
    solar: 20,
    hydro: 15,
    nuclear: 15,
    gas: 5,
    coal: 0,
  },
  moderate: {
    wind: 20,
    solar: 10,
    hydro: 10,
    nuclear: 15,
    gas: 40,
    coal: 5,
  },
  dirty: {
    wind: 5,
    solar: 2,
    hydro: 5,
    nuclear: 10,
    gas: 50,
    coal: 28,
  },
};

const getLevel = (intensity) => {
  if (intensity < THRESHOLDS.CLEAN) return CARBON_LEVELS.CLEAN;
  if (intensity > THRESHOLDS.DIRTY) return CARBON_LEVELS.DIRTY;
  return CARBON_LEVELS.MODERATE;
};

const getEnergyMixForIntensity = (intensity) => {
  const level = getLevel(intensity);
  return MOCK_ENERGY_MIX[level];
};

/**
 * Detect user's zone based on their geolocation
 * Falls back to Southern India (IN-SO) if detection fails
 */
export const detectUserZone = async () => {
  try {
    // Try browser geolocation first
    if ('geolocation' in navigator) {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 5000,
          enableHighAccuracy: false,
        });
      });

      const { latitude, longitude } = position.coords;

      // Simple region detection based on coordinates
      // India: lat 8-37, lon 68-97
      if (latitude >= 8 && latitude <= 37 && longitude >= 68 && longitude <= 97) {
        // Determine India region based on latitude/longitude
        if (latitude < 15) return { zone: 'IN-SO', region: 'Southern India', coords: { latitude, longitude } };
        if (latitude > 28) return { zone: 'IN-NO', region: 'Northern India', coords: { latitude, longitude } };
        if (longitude < 80) return { zone: 'IN-WE', region: 'Western India', coords: { latitude, longitude } };
        if (longitude > 88) return { zone: 'IN-EA', region: 'Eastern India', coords: { latitude, longitude } };
        return { zone: 'IN-SO', region: 'Southern India', coords: { latitude, longitude } };
      }

      // Great Britain: lat 50-60, lon -8 to 2
      if (latitude >= 50 && latitude <= 60 && longitude >= -8 && longitude <= 2) {
        return { zone: 'GB', region: 'Great Britain', coords: { latitude, longitude } };
      }

      // Germany: lat 47-55, lon 6-15
      if (latitude >= 47 && latitude <= 55 && longitude >= 6 && longitude <= 15) {
        return { zone: 'DE', region: 'Germany', coords: { latitude, longitude } };
      }

      // France: lat 42-51, lon -5 to 8
      if (latitude >= 42 && latitude <= 51 && longitude >= -5 && longitude <= 8) {
        return { zone: 'FR', region: 'France', coords: { latitude, longitude } };
      }

      // USA California: lat 32-42, lon -125 to -114
      if (latitude >= 32 && latitude <= 42 && longitude >= -125 && longitude <= -114) {
        return { zone: 'US-CAL-CISO', region: 'California, USA', coords: { latitude, longitude } };
      }

      // USA New York: lat 40-45, lon -80 to -71
      if (latitude >= 40 && latitude <= 45 && longitude >= -80 && longitude <= -71) {
        return { zone: 'US-NY-NYIS', region: 'New York, USA', coords: { latitude, longitude } };
      }
    }
  } catch (error) {
    console.warn('Geolocation failed, using fallback zone:', error.message);
  }

  // Fallback: Try IP-based geolocation (free service)
  try {
    const response = await fetch('https://ipapi.co/json/', {
      signal: AbortSignal.timeout(3000)
    });
    if (response.ok) {
      const data = await response.json();
      const country = data.country_code;

      // Map country to zone
      if (country === 'IN') {
        // Use region for India
        const region = data.region?.toLowerCase() || '';
        if (region.includes('tamil') || region.includes('kerala') || region.includes('karnataka') || region.includes('andhra') || region.includes('telangana')) {
          return { zone: 'IN-SO', region: `${data.region}, India` };
        }
        if (region.includes('delhi') || region.includes('uttar') || region.includes('punjab') || region.includes('haryana')) {
          return { zone: 'IN-NO', region: `${data.region}, India` };
        }
        return { zone: 'IN-SO', region: `${data.region || 'India'}` };
      }
      if (country === 'GB') return { zone: 'GB', region: 'Great Britain' };
      if (country === 'DE') return { zone: 'DE', region: 'Germany' };
      if (country === 'FR') return { zone: 'FR', region: 'France' };
      if (country === 'US') {
        const state = data.region_code;
        if (state === 'CA') return { zone: 'US-CAL-CISO', region: 'California, USA' };
        if (state === 'NY') return { zone: 'US-NY-NYIS', region: 'New York, USA' };
      }
    }
  } catch (error) {
    console.warn('IP geolocation failed:', error.message);
  }

  // Ultimate fallback: Southern India
  return { zone: DEFAULT_ZONE, region: 'Southern India (Default)' };
};

/**
 * Fetches live carbon intensity from Electricity Maps API.
 * Requires VITE_ELECTRICITY_MAPS_API_KEY env variable.
 * Automatically detects user's zone or falls back to Southern India.
 */
export const fetchLiveIntensity = async (zoneOverride = null) => {
  const apiKey = import.meta.env.VITE_ELECTRICITY_MAPS_API_KEY;

  if (!apiKey) {
    console.warn("No API Key found. Using Mock Data.");
    return fetchMockLiveIntensity();
  }

  // Detect zone if not provided
  let zoneInfo = { zone: zoneOverride, region: zoneOverride };
  if (!zoneOverride) {
    zoneInfo = await detectUserZone();
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

    const response = await fetch(
      `https://api.electricitymap.org/v3/carbon-intensity/latest?zone=${zoneInfo.zone}`,
      {
        headers: { "auth-token": apiKey },
        signal: controller.signal,
      },
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      intensity: Math.round(data.carbonIntensity),
      level: getLevel(data.carbonIntensity),
      energyMix: getEnergyMixForIntensity(data.carbonIntensity),
      source: "live",
      zone: zoneInfo.zone,
      region: zoneInfo.region,
      lastUpdated: new Date(),
    };
  } catch (error) {
    console.error("Failed to fetch live data:", error);
    throw error;
  }
};

/**
 * Returns a mock result pretending to be live data.
 */
export const fetchMockLiveIntensity = async () => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  // Get zone info for display
  let zoneInfo;
  try {
    zoneInfo = await detectUserZone();
  } catch {
    zoneInfo = { zone: DEFAULT_ZONE, region: 'Southern India (Default)' };
  }

  // Randomize slightly around a base value
  const base = 250;
  const random = Math.floor(Math.random() * 50) - 25;
  const val = base + random;

  return {
    intensity: val,
    level: getLevel(val),
    energyMix: getEnergyMixForIntensity(val),
    source: "mock-live",
    zone: zoneInfo.zone,
    region: zoneInfo.region,
    lastUpdated: new Date(),
  };
};

/**
 * Returns data for the Simulation Slider
 */
export const getSimulatedIntensity = (value, region = 'Simulation') => {
  return {
    intensity: value,
    level: getLevel(value),
    energyMix: getEnergyMixForIntensity(value),
    source: "simulated",
    zone: 'SIM',
    region: region,
    lastUpdated: new Date(),
  };
};
