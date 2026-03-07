
import React, { useState } from 'react';
import { PrimeCareLogoIcon } from './icons';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [mobileNumber, setMobileNumber] = useState('');
  const [error, setError] = useState('');

  const handleContinue = () => {
    const mobileRegex = /^[0-9]{8}$/; // Simple 8-digit validation
    if (!mobileRegex.test(mobileNumber)) {
      setError('Please enter a valid 8-digit mobile number.');
      return;
    }
    setError('');
    onLogin();
  };

  return (
    <div className="flex items-center justify-center h-screen bg-base-200 font-sans">
      <div className="w-full max-w-sm p-8 space-y-8 bg-base-100 rounded-2xl shadow-xl text-center">
        <div className="flex items-center justify-center">
            <PrimeCareLogoIcon className="w-12 h-12 text-primary" />
            <h1 className="ml-3 text-4xl font-bold text-neutral">Prime Care</h1>
        </div>
        <div>
            <h2 className="text-2xl font-semibold text-neutral">Welcome!</h2>
            <p className="mt-2 text-gray-500">Enter your mobile number to get started.</p>
        </div>
        <div className="space-y-4">
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">+974</span>
                <input
                    type="tel"
                    placeholder="1234 5678"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                    maxLength={8}
                    className="w-full pl-14 pr-3 py-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button
                onClick={handleContinue}
                className="w-full py-3 px-4 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition"
            >
                Continue
            </button>
        </div>
        <p className="text-xs text-gray-400">
            By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
};

export default Login;