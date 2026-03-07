
import React, { useState } from 'react';
import { NavItem } from '../types';
import { DashboardIcon, FitnessIcon, HeartIcon, CalendarIcon, VideoIcon, WhatsAppIcon, PharmacyIcon, BillingIcon, InsuranceIcon, PrimeCareLogoIcon } from './icons';

interface SidebarProps {
  activeView: NavItem;
  setActiveView: (view: NavItem) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { id: 'fitness', label: 'Fitness & Nutrition', icon: FitnessIcon },
  { id: 'mental-health', label: 'Mental Health', icon: HeartIcon },
  { id: 'preventive-care', label: 'Preventive Care', icon: CalendarIcon },
  { id: 'telemedicine', label: 'Telemedicine', icon: VideoIcon },
  { id: 'billing', label: 'Billing', icon: BillingIcon },
  { id: 'insurance', label: 'Insurance', icon: InsuranceIcon },
  { id: 'pharmacy', label: 'Pharmacy', icon: PharmacyIcon },
  { id: 'whatsapp-assistant', label: 'WhatsApp Assistant', icon: WhatsAppIcon },
];

// FIX: Moved NavLink component outside of Sidebar component to avoid re-definition on every render and fix key prop error.
interface NavLinkProps {
  id: NavItem;
  label: string;
  icon: React.FC<{className?: string}>;
  activeView: NavItem;
  onClick: () => void;
}

const NavLink: React.FC<NavLinkProps> = ({ id, label, icon: Icon, activeView, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition-all duration-200 ease-in-out ${
      activeView === id
        ? 'bg-primary text-primary-content shadow-md'
        : 'text-neutral hover:bg-base-300 hover:text-neutral'
    }`}
  >
    <Icon className="w-5 h-5 mr-4" />
    <span className="font-medium">{label}</span>
  </button>
);

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <>
      {/* Mobile Menu Button */}
      <button 
        className="fixed top-4 left-4 z-30 p-2 rounded-full bg-base-100/80 backdrop-blur-sm text-neutral shadow-lg lg:hidden"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar */}
      <aside className={`fixed lg:relative inset-y-0 left-0 z-20 flex-shrink-0 w-64 bg-base-100 shadow-xl transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex flex-col h-full p-4">
          <div className="flex items-center justify-center pt-4 pb-8">
            <PrimeCareLogoIcon className="w-8 h-8 text-primary" />
            <h1 className="ml-2 text-2xl font-bold text-neutral">Prime Care</h1>
          </div>
          <nav className="flex-1 space-y-2">
            {navItems.map(item => (
              <NavLink 
                key={item.id} 
                id={item.id as NavItem} 
                label={item.label} 
                icon={item.icon}
                activeView={activeView}
                onClick={() => {
                  setActiveView(item.id as NavItem);
                  setIsSidebarOpen(false);
                }} 
              />
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
