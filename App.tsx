
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import FitnessTracker from './components/FitnessTracker';
import MentalHealthJournal from './components/MentalHealthJournal';
import PreventiveCare from './components/PreventiveCare';
import { NavItem } from './types';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<NavItem>('dashboard');

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'fitness':
        return <FitnessTracker />;
      case 'mental-health':
        return <MentalHealthJournal />;
      case 'preventive-care':
        return <PreventiveCare />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-base-200 font-sans">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 overflow-y-auto">
        <div className="p-4 sm:p-6 lg:p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
