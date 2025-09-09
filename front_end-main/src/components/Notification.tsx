import React, { ReactNode, MouseEvent, useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { BiCheckDouble, BiCross, BiInfoSquare, BiX, BiXCircle } from 'react-icons/bi';
import { ImCheckboxChecked, ImCross, ImInfo, ImWarning, ImXing } from 'react-icons/im';

type notifType = "success" | "failure" | "info" | "warn"

interface NotificationToastProps {
    isOpen: boolean;
    renderObj: {
        leftSection?: ReactNode;
        midSection: ReactNode;
        rightSection?: ReactNode;
    }
    type: notifType
}

const classMap: Record<notifType, string> = {
    "success": "text-teal-800",
    "failure": "text-red-800",
    "info": "text-sky-800",
    "warn": "text-amber-800",
}

const iconMap: Record<notifType, ReactNode> = {
    "success": <ImCheckboxChecked className="text-teal-600" size={"1.2rem"} />,
    "failure": <ImCross className="text-red-600" size={"1.2rem"} />,
    "info": <ImInfo className="text-sky-600" size={"1.2rem"} />,
    "warn": <ImWarning className="text-amber-600" size={"1.2rem"} />,
}

const NotificationToast: React.FC<NotificationToastProps> = ({ isOpen, renderObj, type }) => {
    const [isToastOpen, setIsToastOpen] = useState(isOpen)

    useEffect(() => {
        setIsToastOpen(isOpen)
    }, [isOpen])

    const notifRoot = typeof document !== 'undefined' ? document.getElementById('notification-root') : null;
    if (!notifRoot) return null;

    return ReactDOM.createPortal(
        <div className={`fixed z-[15] left-[50%] -translate-x-[50%] transition-transform transform duration-300 ${isToastOpen ? 'translate-y-0' : '-translate-y-full'} flex justify-center`}>
            <div className={`${classMap[type]} flex mt-3 items-center gap-[0.6rem] bg-white rounded shadow pl-[1rem] pr-[0.25rem] py-[0.5rem]`}>
                {renderObj?.leftSection || iconMap[type]}
                {renderObj?.midSection}
                <BiX onClick={() => { setIsToastOpen(false) }} className='text-subtext cursor-pointer ml-[0.5rem]' size={"1rem"} />
            </div>
        </div>,
        notifRoot
    );
};

export default NotificationToast;
