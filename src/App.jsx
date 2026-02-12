import React from 'react';
import { CarbonProvider } from './context/CarbonContext';
import { AppLayout } from './components/layout/AppLayout';

function App() {
    return (
        <CarbonProvider>
            <AppLayout />
        </CarbonProvider>
    );
}

export default App;
