import React, { useState, useEffect } from 'react'
import { BiChevronLeft, BiChevronRight, BiUserCircle, } from 'react-icons/bi'
import { HiViewGrid } from 'react-icons/hi'
import { FaChevronRight } from 'react-icons/fa'
import { MdCalendarMonth, MdOutlineEditCalendar, MdSubject, MdAdminPanelSettings, MdPeople, MdAssignment, MdHistory } from "react-icons/md";
import { LuLogs } from "react-icons/lu";
import { PiStudentFill } from "react-icons/pi";
import { Tooltip } from 'react-tooltip'
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { deleteToken, isTokenValid } from '../tokenStorage';


const adminSidenavs = [
    {
        text: "Dashboard",
        path: "/u/dashboard",
        icon: HiViewGrid
    },
    {
        text: "Students",
        path: "/u/students",
        icon: PiStudentFill
    },
    {
        text: "Schedules",
        path: "/u/schedules",
        icon: MdCalendarMonth
    },
    {
        text: "Courses",
        path: "/u/courses",
        icon: MdSubject
    },
    {
        text: "Course Registration",
        path: "/u/course-registration",
        icon: MdAssignment
    },
    {
        text: "Class List Management",
        path: "/u/class-management",
        icon: MdPeople
    },
    // {
    //     text: "Exams",
    //     path: "/u/exams",
    //     icon: MdOutlineEditCalendar
    // },
    {
        text: "User Management",
        path: "/u/user-management",
        icon: MdAdminPanelSettings
    },
    {
        text: "Activity Logs",
        path: "/u/logs",
        icon: MdHistory
    }
];

const sidenavs = [
    {
        text: "Dashboard",
        path: "/u/dashboard",
        icon: HiViewGrid
    },
    {
        text: "Students",
        path: "/u/students",
        icon: PiStudentFill
    },
    {
        text: "Schedules",
        path: "/u/schedules",
        icon: MdCalendarMonth
    },
    {
        text: "Course Registration",
        path: "/u/course-registration",
        icon: MdAssignment
    },
    {
        text: "Class List Management",
        path: "/u/class-management",
        icon: MdPeople
    },
    // {
    //     text: "Exams",
    //     path: "/u/exams",
    //     icon: MdOutlineEditCalendar
    // },
    {
        text: "Activity Logs",
        path: "/u/logs",
        icon: MdHistory
    }
];

export default function TopXSideNav({ children }: { children: React.ReactNode }) {
    // State for dropdown profile menu
    const [sidebarMaximized, setSidebarMaximized] = useState(false)
    const [profileMenuOpen, setProfileMenuOpen] = useState(false)
    const navigate = useNavigate()
    const pathname = useLocation().pathname

    const { user, profile, logout } = useAuthStore();

    // Debug print statements for user role identification
    console.log('TopXSideNav - Current user:', user);
    console.log('TopXSideNav - Current profile:', profile);
    console.log('TopXSideNav - User role:', profile?.role);
    console.log('TopXSideNav - Is admin?', profile?.role === 'admin');
    console.log('TopXSideNav - Is lecturer?', profile?.role === 'lecturer');

    const handleLogout = () => {
        console.log('Logout initiated');
        try {
            // Clear token from localStorage
            deleteToken();
            // Clear user and profile from store
            logout();
            // Force a page reload to ensure complete cleanup
            console.log('Logout completed - redirecting to login');
            // Navigate to login page
            navigate('/', { replace: true });
            // Optional: Force reload to ensure complete state cleanup
            setTimeout(() => {
                window.location.reload();
            }, 100);
        } catch (error) {
            console.error('Error during logout:', error);
            // Force navigation even if there's an error
            window.location.href = '/';
        }
    };

    // Periodic token validation check
    useEffect(() => {
        const checkTokenValidity = () => {
            if (!isTokenValid()) {
                console.log('TopXSideNav: Token invalid or expired, logging out');
                handleLogout();
            }
        };

        // Check immediately
        checkTokenValidity();

        // Check every 5 minutes
        const interval = setInterval(checkTokenValidity, 5 * 60 * 1000);

        return () => clearInterval(interval);
    }, [handleLogout]);

    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            <nav className="bg-white shadow-sm">
                <div className="mx-auto px-[1.3rem] py-4 flex items-center justify-between">
                    {/* Offcanvas Trigger */}
                    <div className='flex gap-[1rem]'>
                        <div
                            className="flex items-center border border-gray-300 px-3 p-2 rounded hover:bg-gray-100 cursor-pointer transition-colors"
                            onClick={() => setSidebarMaximized(!sidebarMaximized)}
                        >
                            {
                                sidebarMaximized ?
                                    <BiChevronLeft size={"1.2rem"} /> :
                                    <BiChevronRight size={"1.2rem"} />
                            }
                        </div>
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
                    </div>

                    {/* Center nav links (hidden on small screens, shown on md+) */}
                    {/* <div className="hidden md:flex space-x-4 ml-auto">
                    <a href="/activities-log" className="text-gray-600 hover:text-gray-800">
                        Activities Log
                    </a>
                    <a href="/registered-classes" className="text-gray-600 hover:text-gray-800">
                        Registered Schedule
                    </a>
                    <a href="/scheduled-exams" className="text-gray-600 hover:text-gray-800">
                        Scheduled Exams
                    </a>
                    </div> */}

                    {/* Profile Dropdown */}
                    <div className="relative ml-3">
                        <div className='flex gap-[0.75rem] items-center'>
                            <div
                                className='flex flex-col items-end cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors'
                                onClick={() => navigate('/u/profile')}
                            >
                                <div className='text-[0.85rem] font-medium text-gray-800'>
                                    {profile?.first_name} {profile?.last_name}
                                </div>
                                <div className='text-[0.75rem] text-gray-600'>
                                    {profile?.email || user?.sub}
                                </div>
                                <div className='text-[0.7rem] text-primary font-medium capitalize'>
                                    {profile?.role || 'lecturer'}
                                </div>
                            </div>
                            <button
                                className="rounded-full focus:outline-none border-2 border-gray-200 hover:border-primary transition-colors cursor-pointer"
                                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                            >
                                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                    <BiUserCircle size={"1.5rem"} className="text-primary" />
                                </div>
                            </button>
                        </div>
                        {profileMenuOpen && (
                            <ul
                                className="absolute right-0 mt-2 bg-white border border-gray-200 rounded shadow-lg w-56 z-50"
                                onMouseLeave={() => setProfileMenuOpen(false)}
                            >
                                <li className="px-4 py-3 border-b border-gray-100">
                                    <div className="text-sm font-medium text-gray-800">
                                        {profile?.first_name} {profile?.last_name}
                                    </div>
                                    <div className="text-xs text-gray-600">
                                        {profile?.email}
                                    </div>
                                    <div className="text-xs text-primary font-medium capitalize mt-1">
                                        {profile?.role} • {profile?.department}
                                    </div>
                                </li>
                                <li>
                                    <button
                                        className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                                        onClick={() => {
                                            navigate('/u/profile');
                                            setProfileMenuOpen(false);
                                        }}
                                    >
                                        View Profile
                                    </button>
                                </li>
                                <li>
                                    <button
                                        className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                                        onClick={() => {
                                            navigate('/u/account-settings');
                                            setProfileMenuOpen(false);
                                        }}
                                    >
                                        Account Settings
                                    </button>
                                </li>
                                <li>
                                    <hr className="border-t my-1" />
                                </li>
                                <li>
                                    <button
                                        className="block w-full text-left px-4 py-2 hover:bg-red-50 hover:text-red-600 text-sm text-red-500"
                                        onClick={() => {
                                            handleLogout();
                                            setProfileMenuOpen(false);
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

            <div className='flex-1 flex'>
                <div className={`relative ${sidebarMaximized ? 'w-[14.5rem]' : 'w-[4rem]'} overflow-visible duration-300 border border-outline shadow-lg bg-white`}>
                    {
                        (profile?.role === "admin" ? adminSidenavs : sidenavs).map((nav, index) => (
                            <div onClick={() => navigate(nav.path)} key={index} className={`flex cursor-pointer items-center mt-[1.4rem]`}>
                                {
                                    sidebarMaximized ?
                                        <>
                                            <div className={` font-[500] duration-300 whitespace-nowrap overflow-hidden text-[0.9rem] ${nav.path === pathname ? 'text-primary-dark font-[600] scale-[1.05] pl-[1.5rem]' : 'text-navtblack dark:text-zinc-400 pl-[1.3rem]'}`}>
                                                {nav.text}
                                            </div>
                                            <div className="ml-auto pr-[1.3rem] whitespace-nowrap overflow-hidden">
                                                {
                                                    nav.path === pathname &&
                                                    <FaChevronRight size={'0.8rem'} />
                                                }
                                            </div>
                                        </>
                                        :
                                        <>
                                            <div className="mx-auto" data-tooltip-id={`${index}`} ><nav.icon className={`w-[1.3rem] h-[1.3rem] duration-300 ${nav.path === pathname ? 'text-primary scale-[1.2]' : 'text-gray-500/60'}`} /></div>
                                            <Tooltip className='z-[5]' style={{ borderStyle: 'solid', borderWidth: '2px', color: "white", fontSize: "0.75rem", borderColor: "#503690", backgroundColor: "#503690" }} variant="light" float id={`${index}`} place="right">{nav.text}</Tooltip>
                                        </>
                                }
                            </div>
                        ))
                    }
                </div>
                <div className='relative flex-1'>
                    <div className='absolute w-full h-full overflow-y-auto'>
                        {children}
                    </div>
                </div>
            </div>


        </div>
    )
}