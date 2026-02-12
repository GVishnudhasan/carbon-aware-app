# Carbon-Aware React App

A demo application that dynamically adapts its UI behavior based on real-time electricity grid carbon intensity.

## Concept
This app demonstrates **Carbon-Aware Coding**:
1.  **Monitor**: Tracks grid carbon intensity (gCO₂/kWh).
2.  **Adapt**: Automatically degrades animations and pauses heavy computations when the grid is "dirty".
3.  **Impact**: Reduces energy consumption during peak carbon hours.

## Features
- **Live/Simulation Mode**: Toggle between real Electricity Maps data and a manual simulation slider.
- **Adaptive Visuals**: "Pulse" animation changes frame rate (60fps vs 15fps) based on grid cleanliness.
- **Adaptive Compute**: Heavy data processing pauses automatically when intensity is high (>300g).
- **Zero External Deps (CSS)**: Built with Vanilla CSS for maximum performance and portability.

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation
1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```

### Live Demo Setup
To use actual live data:
1.  Get a free API key from [Electricity Maps](https://www.electricitymaps.com/).
2.  Create a `.env` file in the root:
    ```
    VITE_ELECTRICITY_MAPS_API_KEY=your_api_key_here
    ```
3.  Restart the server. *The app defaults to simulation mode if no key is present.*

## Architecture
- **`CarbonContext`**: Global state manager for intensity and mode.
- **`useCarbonThrottle`**: Custom hook that slows down function execution based on carbon level.
- **`useCarbonAwareEffect`**: `useEffect` wrapper that triggers different side-effects for Clean/Dirty states.

---
*Built for the "Carbon-Aware Coding" conference talk.*
