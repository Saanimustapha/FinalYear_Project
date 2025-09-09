import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const pageNameMap = {
    '/': "Edugaze Login Page",
    '/register': "Edugaze Registration Page",
    '/verify': "Edugaze Email OTP Verification Page"
}

export default function OuterNavBar() {
    const pathname: keyof typeof pageNameMap = useLocation().pathname as keyof typeof pageNameMap

    return (
        <nav className="bg-white sticky top-0 z-[10] px-[5rem] shadow-sm">
            <div className="container mx-auto px-4 py-4">
                <a className="flex gap-[1rem] items-center" href="#">
                    <img
                        src="ug_logo.png"
                        alt="ug_logo"
                        className="h-[2.5rem]"
                    />
                    <div className="flex flex-col">
                        <span className="font-bold text-gray-800">University of Ghana</span>
                        <span className="text-sm text-gray-600">{pageNameMap[pathname]}</span>
                    </div>
                </a>
            </div>
        </nav>
    )
}