
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DumbbellIcon, HeartIcon, CalendarIcon, UtensilsIcon } from './icons';

const activityData = [
  { name: 'Mon', minutes: 30 },
  { name: 'Tue', minutes: 45 },
  { name: 'Wed', minutes: 60 },
  { name: 'Thu', minutes: 20 },
  { name: 'Fri', minutes: 75 },
  { name: 'Sat', minutes: 90 },
  { name: 'Sun', minutes: 40 },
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
    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-neutral">Welcome Back!</h1>
                <p className="text-gray-500 mt-1">Here's your health snapshot for today.</p>
            </header>

            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card title="Workout Minutes" value="45 min" icon={DumbbellIcon} color="bg-blue-500" />
                <Card title="Calories" value="1,800 kcal" icon={UtensilsIcon} color="bg-green-500" />
                <Card title="Current Mood" value="Happy 😊" icon={HeartIcon} color="bg-yellow-500" />
                <Card title="Next Check-up" value="In 2 weeks" icon={CalendarIcon} color="bg-purple-500" />
            </section>

            <section className="bg-base-100 p-6 rounded-2xl shadow-lg">
                <h2 className="text-xl font-bold text-neutral mb-4">Weekly Activity</h2>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <BarChart data={activityData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" tickLine={false} axisLine={false} />
                            <YAxis unit=" min" tickLine={false} axisLine={false} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                    backdropFilter: 'blur(5px)',
                                    borderRadius: '0.75rem',
                                    border: 'none',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
                                }}
                            />
                            <Bar dataKey="minutes" fill="#0066ff" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>
        </div>
    );
};

export default Dashboard;
