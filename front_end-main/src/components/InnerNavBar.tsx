import React, { useState } from 'react'
import { BiMenu } from 'react-icons/bi'
import { useNavigate } from 'react-router-dom'

export default function InnerNavBar ({ setSidebarOpen }: { setSidebarOpen: (val: boolean) => void }) {


    // State for dropdown profile menu
    const [profileMenuOpen, setProfileMenuOpen] = useState(false)

    // Carousel data
    const slides = [
        {
            img: 'UoG.png',
            title: 'Event 1',
            description: 'Details about event 1.',
        },
        {
            img: 'UG.png',
            title: 'Event 2',
            description: 'Details about event 2.',
        },
        {
            img: '_UG.png',
            title: 'Event 3',
            description: 'Details about event 3.',
        },
    ]
    const [currentSlide, setCurrentSlide] = useState(0)

    const handlePrev = () => {
        setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
    }

    const handleNext = () => {
        setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1))
    }

    return (
        <nav className="bg-white shadow-sm">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                {/* Offcanvas Trigger */}
                <button
                    className="mr-3 border border-gray-300 p-2 rounded
                       hover:bg-gray-200 transition-colors"
                    onClick={() => setSidebarOpen(true)}
                >
                    {/* A simple "hamburger" icon (three bars) */}
                    <BiMenu />
                </button>

                {/* School Logo and Title */}
                <a className="flex gap-[1rem] items-center" href="#">
                    <img
                        src="/ug_logo.png"
                        alt="ug_logo"
                        className="h-[2.5rem]"
                    />
                    <div className="flex flex-col">
                        <span className="font-bold text-gray-800">University of Ghana</span>
                        <span className="text-sm text-gray-600">EduGaze Dashboard</span>
                    </div>
                </a>

                {/* Center nav links (hidden on small screens, shown on md+) */}
                <div className="hidden md:flex space-x-4 ml-auto">
                    <a href="/activities-log" className="text-gray-600 hover:text-gray-800">
                        Activities Log
                    </a>
                    <a href="/registered-classes" className="text-gray-600 hover:text-gray-800">
                        Registered Classes
                    </a>
                    <a href="/scheduled-exams" className="text-gray-600 hover:text-gray-800">
                        Scheduled Exams
                    </a>
                </div>

                {/* Profile Dropdown */}
                <div className="relative ml-3">
                    <button
                        className="rounded-full focus:outline-none border-0"
                        onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                    >
                        <img
                            src="UG.png"
                            alt="Profile Picture"
                            className="rounded-full w-10 h-10"
                        />
                    </button>
                    {profileMenuOpen && (
                        <ul
                            className="absolute right-0 mt-2 bg-white border border-gray-200 rounded shadow-lg w-48"
                            onMouseLeave={() => setProfileMenuOpen(false)}
                        >
                            <li>
                                <a
                                    href="/profile"
                                    className="block px-4 py-2 hover:bg-gray-100"
                                >
                                    View Or Update Profile
                                </a>
                            </li>
                            <li>
                                <hr className="border-t my-1" />
                            </li>
                            <li>
                                <button
                                    className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                                    onClick={() => {
                                        alert('Logout clicked')
                                        // Handle logout logic here
                                    }}
                                >
                                    Logout
                                </button>
                            </li>
                        </ul>
                    )}
                </div>
            </div>
        </nav>
    )
}