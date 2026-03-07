import React, { useState, useEffect, useRef } from 'react';
import { Appointment } from '../types';
import { MicOnIcon, MicOffIcon, VideoOnIcon, VideoOffIcon, PhoneOffIcon } from './icons';

interface VideoCallProps {
    appointment: Appointment;
    onEndCall: () => void;
}

const VideoCall: React.FC<VideoCallProps> = ({ appointment, onEndCall }) => {
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [callDuration, setCallDuration] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const userVideoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
        const timer = setInterval(() => {
            setCallDuration(prev => prev + 1);
        }, 1000);

        // Get user media
        navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            .then(stream => {
                streamRef.current = stream;
                if (userVideoRef.current) {
                    userVideoRef.current.srcObject = stream;
                }
                setIsLoading(false);
            })
            .catch(err => {
                console.error("Error accessing media devices.", err);
                alert("Could not access your camera and microphone. Please check permissions.");
                setIsLoading(false);
                onEndCall();
            });

        return () => {
            clearInterval(timer);
            // Stop media tracks on cleanup
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, [onEndCall]);

    const handleToggleMute = () => {
        if (streamRef.current) {
            streamRef.current.getAudioTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
            setIsMuted(!isMuted);
        }
    };

    const handleToggleCamera = () => {
        if (streamRef.current) {
            streamRef.current.getVideoTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
            setIsCameraOff(!isCameraOff);
        }
    };
    
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    const doctorImageUrl = `https://i.pravatar.cc/1000?img=${appointment.doctorId}`;

    if (isLoading) {
        return (
            <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col items-center justify-center text-white">
                <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-xl">Connecting to {appointment.doctorName}...</p>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col">
            {/* Doctor's Video (Placeholder) */}
            <div className="relative flex-1 bg-gray-800 flex items-center justify-center">
                 <img src={doctorImageUrl} alt={appointment.doctorName} className="w-full h-full object-cover"/>
                 <div className="absolute inset-0 bg-black bg-opacity-30"></div>
                 <div className="absolute top-6 left-6 text-white bg-black/50 p-3 rounded-lg">
                    <h2 className="text-2xl font-bold">In call with {appointment.doctorName}</h2>
                    <p className="text-lg">{appointment.doctorSpecialty}</p>
                 </div>
                 <div className="absolute top-6 right-6 text-white bg-black/50 px-4 py-2 rounded-lg font-mono text-lg">
                    {formatTime(callDuration)}
                 </div>
            </div>

            {/* User's Video */}
            <div className="absolute bottom-28 right-6 w-48 h-36 bg-black rounded-lg overflow-hidden shadow-lg border-2 border-white/50">
                <video ref={userVideoRef} autoPlay muted className={`w-full h-full object-cover transform -scale-x-100 ${isCameraOff ? 'hidden' : 'block'}`}></video>
                <div className={`w-full h-full bg-gray-700 flex items-center justify-center ${isCameraOff ? 'flex' : 'hidden'}`}>
                    <p className="text-white text-sm">Camera Off</p>
                </div>
            </div>

            {/* Controls */}
            <div className="bg-gray-800 bg-opacity-70 backdrop-blur-md p-4 flex justify-center items-center gap-4">
                <button onClick={handleToggleMute} className={`p-4 rounded-full transition ${isMuted ? 'bg-white text-gray-800' : 'bg-gray-600 text-white hover:bg-gray-500'}`}>
                    {isMuted ? <MicOffIcon /> : <MicOnIcon />}
                </button>
                <button onClick={handleToggleCamera} className={`p-4 rounded-full transition ${isCameraOff ? 'bg-white text-gray-800' : 'bg-gray-600 text-white hover:bg-gray-500'}`}>
                    {isCameraOff ? <VideoOffIcon /> : <VideoOnIcon />}
                </button>
                <button onClick={onEndCall} className="p-4 rounded-full bg-red-600 text-white hover:bg-red-700 transition">
                    <PhoneOffIcon />
                </button>
            </div>
        </div>
    );
};

export default VideoCall;