import React, { useState } from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DumbbellIcon, HeartIcon, CalendarIcon, UtensilsIcon, WatchIcon, FootstepsIcon, MoonIcon, BluetoothIcon } from './icons';

const activityData = [
  { name: 'Mon', activeMinutes: 30, steps: 4500 },
  { name: 'Tue', activeMinutes: 45, steps: 6200 },
  { name: 'Wed', activeMinutes: 60, steps: 8100 },
  { name: 'Thu', activeMinutes: 20, steps: 3500 },
  { name: 'Fri', activeMinutes: 75, steps: 10500 },
  { name: 'Sat', activeMinutes: 90, steps: 12300 },
  { name: 'Sun', activeMinutes: 40, steps: 5800 },
];

const Card = ({ title, value, icon: Icon, color }: { title: string; value: string; icon: React.FC<{className?: string}>; color: string; }) => (
    <div className="bg-base-100 p-6 rounded-2xl shadow-lg flex items-center transition-transform transform hover:scale-105">
        <div className={`p-3 rounded-full mr-4 ${color}`}>
            <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-neutral">{value}</p>
        </div>
    </div>
);

const Dashboard: React.FC = () => {
    const [btStatus, setBtStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');

    const handleConnect = () => {
        if (btStatus === 'connected') {
            setBtStatus('disconnected');
            return;
        }
        setBtStatus('connecting');
        setTimeout(() => {
            setBtStatus('connected');
        }, 2000);
    };

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-neutral">Welcome Back!</h1>
                <p className="text-gray-500 mt-1">Here's your health snapshot for today.</p>
            </header>

            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card title="Workout Minutes" value="45 min" icon={DumbbellIcon} color="bg-primary" />
                <Card title="Calories" value="1,800 kcal" icon={UtensilsIcon} color="bg-primary/80" />
                <Card title="Current Mood" value="Happy 😊" icon={HeartIcon} color="bg-primary/60" />
                <Card title="Next Check-up" value="In 2 weeks" icon={CalendarIcon} color="bg-primary/40" />
            </section>

            <section className="bg-base-100 p-6 rounded-2xl shadow-lg">
                <h2 className="text-xl font-bold text-neutral mb-4">Weekly Activity Progress</h2>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <ComposedChart data={activityData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" tickLine={false} axisLine={false} />
                            <YAxis yAxisId="left" unit=" min" tickLine={false} axisLine={false} />
                            <YAxis yAxisId="right" orientation="right" tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                    backdropFilter: 'blur(5px)',
                                    borderRadius: '0.75rem',
                                    border: 'none',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
                                }}
                                formatter={(value: number, name: string) => {
                                    if (name === 'Active Minutes') {
                                        return [`${value} min`, name];
                                    }
                                    if (name === 'Steps') {
                                        return [`${value.toLocaleString()} steps`, name];
                                    }
                                    return [value, name];
                                }}
                            />
                            <Legend verticalAlign="top" wrapperStyle={{paddingBottom: '20px'}} />
                            <Bar yAxisId="left" dataKey="activeMinutes" name="Active Minutes" fill="#27F5F5" radius={[4, 4, 0, 0]} />
                            <Line yAxisId="right" type="monotone" dataKey="steps" name="Steps" stroke="#1ED4D4" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6, strokeWidth: 2, fill: '#fff' }} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </section>

            <section>
                 <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4 sm:gap-0">
                    <h2 className="text-xl font-bold text-neutral">Wearable Device Sync</h2>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <div className="relative flex items-center justify-center">
                                <span className={`absolute h-3 w-3 rounded-full ${btStatus === 'connected' ? 'bg-green-500' : 'bg-gray-400'} ${btStatus === 'connecting' ? 'animate-ping' : ''}`}></span>
                                <span className={`h-3 w-3 rounded-full ${btStatus === 'connected' ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                            </div>
                            <span className="text-sm font-medium text-gray-600">
                                {btStatus === 'connected' ? 'Connected' : btStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
                            </span>
                        </div>
                        <button 
                            onClick={handleConnect}
                            disabled={btStatus === 'connecting'}
                            className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <BluetoothIcon className="w-4 h-4" />
                            <span>{btStatus === 'connected' ? 'Disconnect' : 'Connect'}</span>
                        </button>
                    </div>
                </div>
                <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity duration-500 ${btStatus !== 'connected' ? 'opacity-50 grayscale pointer-events-none' : 'opacity-100'}`}>
                    <Card title="Live Heart Rate" value="72 bpm" icon={WatchIcon} color="bg-primary" />
                    <Card title="Steps Today" value="8,254" icon={FootstepsIcon} color="bg-primary/80" />
                    <Card title="Sleep Last Night" value="7h 30m" icon={MoonIcon} color="bg-primary/60" />
                </div>
            </section>
        </div>
    );
};

export default Dashboard;