
import React, { useState } from 'react';
import { getPositiveAffirmation } from '../services/geminiService';
import { HeartIcon, SparklesIcon } from './icons';

const moods = [
    { emoji: '😊', label: 'Happy' },
    { emoji: '🙂', label: 'Okay' },
    { emoji: '😐', label: 'Meh' },
    { emoji: '😟', label: 'Sad' },
    { emoji: '😠', label: 'Angry' },
];

const MentalHealthJournal: React.FC = () => {
    const [selectedMood, setSelectedMood] = useState<string | null>(null);
    const [journalEntry, setJournalEntry] = useState('');
    const [affirmation, setAffirmation] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleGetAffirmation = async () => {
        setIsLoading(true);
        setAffirmation('');
        try {
            const result = await getPositiveAffirmation(selectedMood || undefined);
            setAffirmation(result);
        } catch (error) {
            setAffirmation('Remember to be kind to yourself today.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-neutral">Mental Health Journal</h1>
                <p className="text-gray-500 mt-1">Check in with your feelings and thoughts.</p>
            </header>

            <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-6">
                <div>
                    <h2 className="text-xl font-bold text-neutral mb-3">How are you feeling today?</h2>
                    <div className="flex flex-wrap gap-4">
                        {moods.map(({ emoji, label }) => (
                            <button
                                key={label}
                                onClick={() => setSelectedMood(label)}
                                className={`flex flex-col items-center p-4 rounded-lg border-2 transition w-24 ${
                                    selectedMood === label ? 'border-primary bg-primary/10' : 'border-transparent bg-base-200 hover:bg-base-300'
                                }`}
                            >
                                <span className="text-4xl">{emoji}</span>
                                <span className="mt-2 text-sm font-medium">{label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <h2 className="text-xl font-bold text-neutral mb-3">Write down your thoughts</h2>
                    <textarea
                        className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                        rows={6}
                        placeholder="What's on your mind?..."
                        value={journalEntry}
                        onChange={(e) => setJournalEntry(e.target.value)}
                    />
                </div>
                <button className="w-full py-2 px-4 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition">
                    Save Entry
                </button>
            </div>
            
            <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                <div className="flex items-center">
                    <SparklesIcon className="w-6 h-6 text-accent" />
                    <h2 className="text-xl font-bold text-neutral ml-2">Need a pick-me-up?</h2>
                </div>
                <p className="text-gray-600">Get a positive affirmation to brighten your day.</p>
                <button 
                    onClick={handleGetAffirmation}
                    disabled={isLoading}
                    className="w-full py-2 px-4 bg-accent text-white rounded-lg font-semibold hover:opacity-90 transition disabled:bg-gray-400"
                >
                    {isLoading ? 'Generating...' : 'Get a Positive Thought'}
                </button>
                {affirmation && (
                    <div className="p-4 bg-yellow-100 text-yellow-800 border-l-4 border-yellow-400 rounded-r-lg">
                        <p className="font-medium italic">"{affirmation}"</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MentalHealthJournal;
