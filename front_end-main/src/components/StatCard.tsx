import { FunctionComponent } from "react";

interface StatCardProps {
    icon: FunctionComponent;
    title: string;
    count: string;
    percentage?: string;
    iconBgClass: string;
    alt?: boolean;
}

export default function StatCard({ icon: Icon, title, count, percentage, iconBgClass, alt }: StatCardProps) {
    return (
        <div className={`flex flex-col justify-end ${alt ? 'bg-primary-dark text-white' : 'bg-white'} rounded-[0.5rem] border-[0.5px] border-gray-300 gap-[1rem] px-[1.5rem] py-[1rem]`}>
            <div className="flex items-center gap-[0.625rem]">
                <div className={`w-[2.5rem] h-[2.5rem] rounded-[0.25rem] ${iconBgClass} flex items-center justify-center`}>
                    <Icon />
                </div>
                <div className="text-[0.9rem] font-medium">{title}</div>
                <div className="text-[1.5375rem] font-semibold ml-auto">{count}</div>
            </div>
            {/* <div>
                <div className="text-[1.5375rem] font-semibold">{count}</div>
                {
                    percentage &&
                    <div className="text-[0.75rem] font-medium">
                        <span className="text-teal-500">{percentage}</span> in the last month
                    </div>
                }
            </div> */}
        </div>
    );
};