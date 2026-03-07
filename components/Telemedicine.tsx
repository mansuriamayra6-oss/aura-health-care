import React, { useState, useMemo } from 'react';
import { Doctor, Appointment } from '../types';
import { VideoIcon, CalendarIcon } from './icons';
import VideoCall from './VideoCall';

const mockDoctors: Doctor[] = [
    { id: 1, name: 'Dr. Evelyn Reed', specialty: 'Cardiology', experience: 15, rating: 4.9, imageUrl: `https://i.pravatar.cc/150?img=1`, city: 'Dubai, Doha qatar' },
    { id: 2, name: 'Dr. Marcus Thorne', specialty: 'Dermatology', experience: 12, rating: 4.8, imageUrl: `https://i.pravatar.cc/150?img=2`, city: 'Dubai, Doha qatar' },
    { id: 3, name: 'Dr. Julia Chen', specialty: 'Pediatrics', experience: 10, rating: 4.9, imageUrl: `https://i.pravatar.cc/150?img=3`, city: 'Dubai, Doha qatar' },
    { id: 4, name: 'Dr. Samuel Jones', specialty: 'Neurology', experience: 20, rating: 4.7, imageUrl: `https://i.pravatar.cc/150?img=4`, city: 'Dubai, Doha qatar' },
    { id: 5, name: 'Dr. Anya Sharma', specialty: 'General Practice', experience: 8, rating: 4.8, imageUrl: `https://i.pravatar.cc/150?img=5`, city: 'Dubai, Doha qatar' },
    { id: 6, name: 'Dr. Ben Carter', specialty: 'Orthopedics', experience: 18, rating: 4.6, imageUrl: `https://i.pravatar.cc/150?img=6`, city: 'Dubai, Doha qatar' },
    { id: 7, name: 'Dr. Olivia Martinez', specialty: 'Cardiology', experience: 10, rating: 4.8, imageUrl: `https://i.pravatar.cc/150?img=7`, city: 'Dubai, Doha qatar' },
    { id: 8, name: 'Dr. Keyur Buch', specialty: 'Neurology', experience: 10, rating: 4.8, imageUrl: `https://i.pravatar.cc/150?img=51`, city: 'Dubai, Doha qatar' },
];

const mockAppointments: Appointment[] = [
    { id: 1, doctorId: 5, doctorName: 'Dr. Anya Sharma', doctorSpecialty: 'General Practice', date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), type: 'Video Call' },
];

// FIX: Moved DoctorCard component outside of Telemedicine component to avoid re-definition on every render and fix potential key prop errors.
const DoctorCard: React.FC<{ doctor: Doctor; onBook: (doctor: Doctor) => void; }> = ({ doctor, onBook }) => (
    <div className="bg-base-200 rounded-xl p-4 flex flex-col items-center text-center transition-transform transform hover:scale-105">
        <img src={doctor.imageUrl} alt={`Dr. ${doctor.name}`} className="w-24 h-24 rounded-full mb-4 object-cover" />
        <h3 className="font-bold text-neutral">{doctor.name}</h3>
        <p className="text-sm text-primary font-medium">{doctor.specialty}</p>
        <p className="text-xs text-gray-500 mt-1">{doctor.city}</p>
        <div className="flex items-center my-2">
            <span className="text-yellow-500">★</span>
            <span className="ml-1 font-semibold text-sm">{doctor.rating}</span>
        </div>
        <button 
            onClick={() => onBook(doctor)}
            className="w-full mt-2 py-2 px-4 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition text-sm">
            Book Appointment
        </button>
    </div>
);

// FIX: Moved AppointmentItem component outside of Telemedicine component to avoid re-definition on every render and fix potential key prop errors.
const AppointmentItem: React.FC<{ appointment: Appointment; onStartCall: (appointment: Appointment) => void; }> = ({ appointment, onStartCall }) => (
    <li className="flex items-center justify-between p-4 bg-base-200 rounded-lg">
        <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-full mr-4">
                <VideoIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
                <p className="font-medium text-neutral">{appointment.type} with {appointment.doctorName}</p>
                <p className="text-sm text-gray-500">
                    {new Date(appointment.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
            </div>
        </div>
        <button onClick={() => onStartCall(appointment)} className="text-sm font-semibold text-white bg-secondary hover:bg-secondary-focus transition px-3 py-2 rounded-lg flex items-center gap-2">
            <VideoIcon className="w-4 h-4" />
            <span>Start Call</span>
        </button>
    </li>
);

// FIX: Moved FilterPill component outside of Telemedicine component to avoid re-definition on every render and fix key prop error.
const FilterPill: React.FC<{label: string, currentFilter: string, setFilter: (value: string) => void}> = ({ label, currentFilter, setFilter }) => (
    <button
        onClick={() => setFilter(label)}
        className={`px-4 py-2 rounded-full font-semibold text-sm transition whitespace-nowrap ${
            currentFilter === label ? 'bg-primary text-primary-content' : 'bg-base-200 text-neutral hover:bg-base-300'
        }`}
    >
        {label}
    </button>
);

const Telemedicine: React.FC = () => {
    const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
    const [specialtyFilter, setSpecialtyFilter] = useState<string>('All');
    const [cityFilter, setCityFilter] = useState<string>('All');
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
    const [isCallActive, setIsCallActive] = useState(false);
    const [currentCallAppointment, setCurrentCallAppointment] = useState<Appointment | null>(null);

    const specialties = ['All', ...Array.from(new Set(mockDoctors.map(d => d.specialty)))];
    const cities = ['All', ...Array.from(new Set(mockDoctors.map(d => d.city)))];

    const handleBookClick = (doctor: Doctor) => {
        setSelectedDoctor(doctor);
        setIsBookingModalOpen(true);
    };

    const handleConfirmBooking = () => {
        if (!selectedDoctor) return;
        const newAppointment: Appointment = {
            id: Date.now(),
            doctorId: selectedDoctor.id,
            doctorName: selectedDoctor.name,
            doctorSpecialty: selectedDoctor.specialty,
            date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // Mock date 5 days from now
            type: 'Video Call',
        };
        setAppointments(prev => [...prev, newAppointment].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
        setIsBookingModalOpen(false);
        setSelectedDoctor(null);
    };

    const handleStartCall = (appointment: Appointment) => {
        setCurrentCallAppointment(appointment);
        setIsCallActive(true);
    };

    const handleEndCall = () => {
        setIsCallActive(false);
        setCurrentCallAppointment(null);
    };
    
    const filteredDoctors = useMemo(() => {
        return mockDoctors.filter(doctor => {
            const specialtyMatch = specialtyFilter === 'All' || doctor.specialty === specialtyFilter;
            const cityMatch = cityFilter === 'All' || doctor.city === cityFilter;
            return specialtyMatch && cityMatch;
        });
    }, [specialtyFilter, cityFilter]);

    return (
        <>
            <div className="space-y-8">
                <header>
                    <h1 className="text-3xl font-bold text-neutral">Telemedicine</h1>
                    <p className="text-gray-500 mt-1">Consult with top doctors from the comfort of your home.</p>
                </header>

                <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                    <div className="flex items-center">
                        <CalendarIcon className="w-6 h-6 text-primary" />
                        <h2 className="text-xl font-bold text-neutral ml-2">Upcoming Appointments</h2>
                    </div>
                    <ul className="space-y-3">
                        {appointments.length > 0 ? (
                            appointments.map(a => <AppointmentItem key={a.id} appointment={a} onStartCall={handleStartCall} />)
                        ) : (
                            <p className="text-gray-500 text-center py-4">No upcoming appointments.</p>
                        )}
                    </ul>
                </div>

                <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                    <h2 className="text-xl font-bold text-neutral">Find a Doctor</h2>
                    <div className="space-y-4">
                        <div>
                            <h3 className="font-semibold text-sm text-gray-500 mb-2">Filter by Specialty</h3>
                            <div className="overflow-x-auto py-2 -mx-2 px-2">
                                <div className="flex space-x-2">
                                    {specialties.map(specialty => (
                                        <FilterPill key={specialty} label={specialty} currentFilter={specialtyFilter} setFilter={setSpecialtyFilter} />
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-semibold text-sm text-gray-500 mb-2">Filter by City</h3>
                             <div className="overflow-x-auto py-2 -mx-2 px-2">
                                <div className="flex space-x-2">
                                    {cities.map(city => (
                                        <FilterPill key={city} label={city} currentFilter={cityFilter} setFilter={setCityFilter} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-4">
                        {filteredDoctors.map(doctor => (
                            <DoctorCard key={doctor.id} doctor={doctor} onBook={handleBookClick} />
                        ))}
                    </div>
                </div>
            </div>

            {/* Booking Modal */}
            {isBookingModalOpen && selectedDoctor && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-base-100 rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
                        <h2 className="text-2xl font-bold text-neutral mb-2">Confirm Booking</h2>
                        <p className="text-gray-600 mb-6">
                            You are booking a video consultation with <br/>
                            <span className="font-bold text-primary">{selectedDoctor.name}</span> ({selectedDoctor.specialty}).
                        </p>
                        <div className="flex justify-center gap-4">
                            <button
                                onClick={() => setIsBookingModalOpen(false)}
                                className="px-6 py-2 rounded-lg bg-base-200 text-neutral font-semibold hover:bg-base-300 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmBooking}
                                className="px-6 py-2 rounded-lg bg-primary text-primary-content font-semibold hover:bg-primary-focus transition"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Video Call Modal */}
            {isCallActive && currentCallAppointment && (
                <VideoCall 
                    appointment={currentCallAppointment} 
                    onEndCall={handleEndCall} 
                />
            )}
        </>
    );
};

export default Telemedicine;