
import React, { useState, useRef, useEffect } from 'react';
import { getPositiveAffirmation } from '../services/geminiService';
import { HeartIcon, SparklesIcon, LungsIcon, BookOpenIcon, PlayIcon, PauseIcon, HeadphonesIcon } from './icons';

const moods = [
    { emoji: '😊', label: 'Happy' },
    { emoji: '🙂', label: 'Okay' },
    { emoji: '😐', label: 'Meh' },
    { emoji: '😟', label: 'Sad' },
    { emoji: '😠', label: 'Angry' },
];

interface MeditationTrack {
    id: number;
    title: string;
    category: string;
    description: string;
    durationText: string;
    audioSrc: string;
}

const meditationsByCategory: Record<string, MeditationTrack[]> = {
    "Stress & Anxiety": [
        { id: 1, title: 'Mindful Breathing', category: 'Stress & Anxiety', description: 'Center yourself with this short, calming breathing exercise.', durationText: '3 min', audioSrc: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
        { id: 2, title: 'Body Scan for Stress Relief', category: 'Stress & Anxiety', description: 'Release tension from your body, one area at a time.', durationText: '10 min', audioSrc: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
    ],
    "Sleep": [
        { id: 3, title: 'Deep Sleep Relaxation', category: 'Sleep', description: 'Drift off into a peaceful sleep with this guided meditation.', durationText: '15 min', audioSrc: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
    ],
    "Focus": [
         { id: 4, title: 'Sharpen Your Focus', category: 'Focus', description: 'Improve your concentration and productivity.', durationText: '5 min', audioSrc: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
    ],
    "Mindfulness": [
        { id: 5, title: 'Walking Meditation', category: 'Mindfulness', description: 'Bring awareness to your body and surroundings while walking.', durationText: '10 min', audioSrc: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
    ]
};


const MentalHealthJournal: React.FC = () => {
    const [selectedMood, setSelectedMood] = useState<string | null>(null);
    const [journalEntry, setJournalEntry] = useState('');
    const [gratitudeEntries, setGratitudeEntries] = useState(['', '', '']);
    const [affirmation, setAffirmation] = useState('');
    const [isLoadingAffirmation, setIsLoadingAffirmation] = useState(false);

    // Breathing exercise state
    const [isBreathing, setIsBreathing] = useState(false);
    const [breathInstruction, setBreathInstruction] = useState('Start');
    const [animationState, setAnimationState] = useState('');
    const breathIntervalRef = useRef<number | null>(null);
    
    // Meditation state
    const [currentTrack, setCurrentTrack] = useState<MeditationTrack | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        // Effect for handling audio play/pause
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.play().catch(e => console.error("Audio play failed:", e));
            } else {
                audioRef.current.pause();
            }
        }
    }, [isPlaying, currentTrack]);

    useEffect(() => {
        // Cleanup effect for intervals and audio
        return () => {
            if (breathIntervalRef.current) {
                clearTimeout(breathIntervalRef.current);
            }
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);

    const handleGetAffirmation = async () => {
        setIsLoadingAffirmation(true);
        setAffirmation('');
        try {
            const result = await getPositiveAffirmation(selectedMood || undefined);
            setAffirmation(result);
        } catch (error) {
            setAffirmation('Remember to be kind to yourself today.');
        } finally {
            setIsLoadingAffirmation(false);
        }
    };

    const handleGratitudeChange = (index: number, value: string) => {
        const newEntries = [...gratitudeEntries];
        newEntries[index] = value;
        setGratitudeEntries(newEntries);
    };
    
    const toggleBreathingExercise = () => {
        if (isBreathing) {
            if (breathIntervalRef.current) clearTimeout(breathIntervalRef.current);
            setIsBreathing(false);
            setBreathInstruction('Start');
            setAnimationState('');
        } else {
            setIsBreathing(true);
            const sequence = [
                { instruction: 'Breathe In...', duration: 4000, animation: 'breathing-in' },
                { instruction: 'Hold', duration: 4000, animation: '' },
                { instruction: 'Breathe Out...', duration: 4000, animation: 'breathing-out' },
                { instruction: 'Hold', duration: 4000, animation: '' },
            ];
            let currentStep = 0;

            const runStep = () => {
                setBreathInstruction(sequence[currentStep].instruction);
                setAnimationState(sequence[currentStep].animation);
                breathIntervalRef.current = window.setTimeout(() => {
                    currentStep = (currentStep + 1) % sequence.length;
                    runStep();
                }, sequence[currentStep].duration);
            };
            runStep();
        }
    };
    
    const handleSelectTrack = (track: MeditationTrack) => {
        if (currentTrack?.id === track.id) {
            togglePlayPause();
        } else {
            setCurrentTrack(track);
            setIsPlaying(true);
        }
    };

    const togglePlayPause = () => {
        if (currentTrack) {
            setIsPlaying(!isPlaying);
        }
    };
    
    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const handleTimeUpdate = (e: React.SyntheticEvent<HTMLAudioElement>) => {
        setCurrentTime(e.currentTarget.currentTime);
    };

    const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLAudioElement>) => {
        setDuration(e.currentTarget.duration);
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (audioRef.current) {
            audioRef.current.currentTime = Number(e.target.value);
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    return (
        <div className="space-y-8">
             {/* Hidden audio element */}
            <audio
                ref={audioRef}
                src={currentTrack?.audioSrc}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
            />
            <header>
                <h1 className="text-3xl font-bold text-neutral">Mental Well-being</h1>
                <p className="text-gray-500 mt-1">Tools and exercises to support your mental health.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column */}
                <div className="space-y-8">
                    <div className="bg-base-100 p-6 rounded-2xl shadow-lg">
                        <h2 className="text-xl font-bold text-neutral mb-3">How are you feeling today?</h2>
                        <div className="flex flex-wrap gap-4">
                            {moods.map(({ emoji, label }) => (
                                <button
                                    key={label}
                                    onClick={() => setSelectedMood(label)}
                                    className={`flex flex-col items-center p-3 rounded-lg border-2 transition w-20 h-20 justify-center ${
                                        selectedMood === label ? 'border-primary bg-primary/10' : 'border-transparent bg-base-200 hover:bg-base-300'
                                    }`}
                                >
                                    <span className="text-3xl">{emoji}</span>
                                    <span className="mt-1 text-xs font-medium">{label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-base-100 p-6 rounded-2xl shadow-lg text-center flex flex-col items-center justify-center h-80">
                         <div className="flex items-center mb-4">
                            <LungsIcon className="w-6 h-6 text-primary" />
                            <h2 className="text-xl font-bold text-neutral ml-2">Guided Breathing</h2>
                        </div>
                        <div className="relative w-40 h-40 flex items-center justify-center">
                            <div className={`absolute inset-0 bg-primary/10 rounded-full transition-transform duration-1000 ease-in-out ${animationState}`}></div>
                            <span className="relative text-lg font-semibold text-primary">{breathInstruction}</span>
                        </div>
                        <button onClick={toggleBreathingExercise} className="mt-6 px-6 py-2 bg-primary text-primary-content rounded-full font-semibold hover:bg-primary-focus transition">
                            {isBreathing ? 'Stop' : 'Start'}
                        </button>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                    <div className="bg-base-100 p-6 rounded-2xl shadow-lg">
                         <div className="flex items-center mb-4">
                            <HeadphonesIcon className="w-6 h-6 text-primary" />
                            <h2 className="text-xl font-bold text-neutral ml-2">Guided Meditations</h2>
                        </div>
                        <div className="space-y-4">
                            {Object.entries(meditationsByCategory).map(([category, tracks]) => (
                                <div key={category}>
                                    <h3 className="font-semibold text-neutral mb-2">{category}</h3>
                                    <div className="space-y-3">
                                        {tracks.map(track => (
                                            <div key={track.id} className="flex items-center justify-between p-3 bg-base-200 rounded-lg">
                                                <div>
                                                    <p className="font-semibold text-neutral">{track.title}</p>
                                                    <p className="text-sm text-gray-500">{track.description}</p>
                                                </div>
                                                <button onClick={() => handleSelectTrack(track)} className="p-2 rounded-full bg-primary text-primary-content hover:bg-primary-focus transition">
                                                    {isPlaying && currentTrack?.id === track.id ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5" />}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                         {currentTrack && (
                            <div className="mt-6 p-4 bg-primary text-primary-content rounded-lg space-y-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm opacity-80">{currentTrack.category}</p>
                                        <p className="font-bold">{currentTrack.title}</p>
                                    </div>
                                    <button onClick={togglePlayPause} className="p-2 rounded-full bg-white/20 hover:bg-white/40">
                                        {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
                                    </button>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono">{formatTime(currentTime)}</span>
                                    <input
                                        type="range"
                                        min="0"
                                        max={duration || 0}
                                        value={currentTime}
                                        onChange={handleSeek}
                                        className="w-full h-2 bg-white/30 rounded-lg appearance-none cursor-pointer"
                                    />
                                    <span className="text-xs font-mono">{formatTime(duration)}</span>
                                </div>
                            </div>
                         )}
                    </div>
                    
                     <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                        <div className="flex items-center">
                            <SparklesIcon className="w-6 h-6 text-accent" />
                            <h2 className="text-xl font-bold text-neutral ml-2">Daily Affirmation</h2>
                        </div>
                        <p className="text-gray-600">Get a positive thought to brighten your day, tailored to your mood.</p>
                        <button 
                            onClick={handleGetAffirmation}
                            disabled={isLoadingAffirmation}
                            className="w-full py-2 px-4 bg-accent text-white rounded-lg font-semibold hover:opacity-90 transition disabled:bg-gray-400"
                        >
                            {isLoadingAffirmation ? 'Generating...' : 'Get a Positive Thought'}
                        </button>
                        {affirmation && (
                            <div className="p-4 bg-yellow-100 text-yellow-800 border-l-4 border-yellow-400 rounded-r-lg">
                                <p className="font-medium italic">"{affirmation}"</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-6">
                 <div className="flex items-center">
                    <BookOpenIcon className="w-6 h-6 text-primary" />
                    <h2 className="text-xl font-bold text-neutral ml-2">Daily Journal</h2>
                </div>

                <div>
                    <h3 className="font-semibold text-neutral mb-2">What are three things you're grateful for today?</h3>
                    <div className="space-y-2">
                        {[0, 1, 2].map(index => (
                             <input
                                key={index}
                                type="text"
                                placeholder={`Grateful thought #${index + 1}`}
                                value={gratitudeEntries[index]}
                                onChange={(e) => handleGratitudeChange(index, e.target.value)}
                                className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                            />
                        ))}
                    </div>
                </div>
                
                <div>
                    <h3 className="font-semibold text-neutral mb-2">Reflect on your day</h3>
                    <textarea
                        className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                        rows={5}
                        placeholder="What's on your mind?..."
                        value={journalEntry}
                        onChange={(e) => setJournalEntry(e.target.value)}
                    />
                </div>
                <button className="w-full py-2 px-4 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition">
                    Save Entry
                </button>
            </div>
        </div>
    );
};

export default MentalHealthJournal;