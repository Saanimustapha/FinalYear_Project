import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MdHistory, MdPerson, MdAccessTime } from 'react-icons/md';
import { activityLogService } from '../api/services';
import { useAuthStore } from '../store/useAuthStore';

// const activityLogData = [
//     { timestamp: "2025-04-06 10:00 AM", action: "Video Uploaded", user: "John Doe", status: "Success" },
//     { timestamp: "2025-04-06 10:15 AM", action: "File Downloaded", user: "Jane Smith", status: "Failed" },
//     { timestamp: "2025-04-06 10:30 AM", action: "Profile Updated", user: "Mark Johnson", status: "Success" },
//     { timestamp: "2025-04-06 10:45 AM", action: "Password Reset", user: "Sarah Williams", status: "Success" },
//     { timestamp: "2025-04-06 11:00 AM", action: "Video Uploaded", user: "David Lee", status: "Success" },
//     { timestamp: "2025-04-06 11:10 AM", action: "File Downloaded", user: "Alice Brown", status: "Success" },
//     { timestamp: "2025-04-06 11:20 AM", action: "Profile Updated", user: "Chris Davis", status: "Failed" },
//     { timestamp: "2025-04-06 11:30 AM", action: "Password Reset", user: "Emma Wilson", status: "Success" },
//     { timestamp: "2025-04-06 11:40 AM", action: "Video Uploaded", user: "Oliver Martinez", status: "Failed" },
//     { timestamp: "2025-04-06 11:50 AM", action: "File Downloaded", user: "Liam Taylor", status: "Success" },
//     { timestamp: "2025-04-06 12:00 PM", action: "Profile Updated", user: "Isabella Harris", status: "Success" },
//     { timestamp: "2025-04-06 12:10 PM", action: "Password Reset", user: "Ethan Clark", status: "Failed" },
//     { timestamp: "2025-04-06 12:20 PM", action: "Video Uploaded", user: "Mia Walker", status: "Success" },
//     { timestamp: "2025-04-06 12:30 PM", action: "File Downloaded", user: "Charlotte Young", status: "Failed" },
//     { timestamp: "2025-04-06 12:40 PM", action: "Profile Updated", user: "James Lewis", status: "Success" },
//     { timestamp: "2025-04-06 12:50 PM", action: "Password Reset", user: "Benjamin Robinson", status: "Success" },
//     { timestamp: "2025-04-06 01:00 PM", action: "Video Uploaded", user: "Amelia Hall", status: "Failed" },
//     { timestamp: "2025-04-06 01:10 PM", action: "File Downloaded", user: "Lucas Allen", status: "Success" },
//     { timestamp: "2025-04-06 01:20 PM", action: "Profile Updated", user: "Elijah King", status: "Failed" },
//     { timestamp: "2025-04-06 01:30 PM", action: "Password Reset", user: "Grace Scott", status: "Success" },
//     { timestamp: "2025-04-06 01:40 PM", action: "Video Uploaded", user: "Logan Adams", status: "Success" },
//     { timestamp: "2025-04-06 01:50 PM", action: "File Downloaded", user: "Zoe Carter", status: "Success" },
//     { timestamp: "2025-04-06 02:00 PM", action: "Profile Updated", user: "Jack Mitchell", status: "Failed" },
//     { timestamp: "2025-04-06 02:10 PM", action: "Password Reset", user: "Madison Perez", status: "Success" },
//     { timestamp: "2025-04-06 02:20 PM", action: "Video Uploaded", user: "Henry Nelson", status: "Success" },
//     { timestamp: "2025-04-06 02:30 PM", action: "File Downloaded", user: "Victoria Gray", status: "Failed" },
//     { timestamp: "2025-04-06 02:40 PM", action: "Profile Updated", user: "Sebastian Carter", status: "Success" },
//     { timestamp: "2025-04-06 02:50 PM", action: "Password Reset", user: "Sophia White", status: "Failed" },
//     { timestamp: "2025-04-06 03:00 PM", action: "Video Uploaded", user: "Aiden Perez", status: "Success" },
//     { timestamp: "2025-04-06 03:10 PM", action: "File Downloaded", user: "Lily Mitchell", status: "Success" },
//     { timestamp: "2025-04-06 03:20 PM", action: "Profile Updated", user: "Samuel Moore", status: "Failed" },
//     { timestamp: "2025-04-06 03:30 PM", action: "Password Reset", user: "Nora Jackson", status: "Success" },
// ];


const ActivityLog: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const { profile } = useAuthStore();

    const { data: activityLogData, isLoading, error } = useQuery({
        queryKey: ["activity-log"],
        queryFn: async () => {
            console.log('Fetching activity logs from /activity-log/activity...');
            try {
                const result = await activityLogService.getActivityLogs();
                console.log('Activity logs API response:', result);
                return result;
            } catch (err) {
                console.error('Activity logs API error:', err);
                throw err;
            }
        },
        enabled: !!profile,
    });

    console.log('Activity log page - profile:', profile);
    console.log('Activity log page - data:', activityLogData);
    console.log('Activity log page - isLoading:', isLoading);
    console.log('Activity log page - error:', error);

    // Filter logs based on search term
    const filteredLogs = activityLogData?.filter(log =>
        log.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const formatTimestamp = (timestamp: string) => {
        return new Date(timestamp).toLocaleString();
    };

    return (
        <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
            <div className="mt-6">
                <div className="text-left">
                    <h3 className="text-lg font-semibold text-headertext">Activity Logs</h3>
                    <p className="text-subtext text-sm mt-1">Track system activities and user actions</p>
                </div>
            </div>

            <div className="bg-white shadow-sm rounded">
                <div className="border-b border-gray-200 p-4">
                    <div className="flex justify-between items-center">
                        <h5 className="font-semibold">Recent Activities</h5>
                        <input
                            type="text"
                            placeholder="Search activities..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                    </div>
                </div>

                <div className="p-4">
                    {isLoading ? (
                        <div className="text-center py-8 text-sm">Loading activity logs...</div>
                    ) : error ? (
                        <div className="text-center py-8 text-red-500 text-sm">Error loading activity logs</div>
                    ) : filteredLogs.length > 0 ? (
                        <div className="space-y-3">
                            {filteredLogs.map((log, index) => (
                                <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <MdPerson className="text-gray-500" size="1rem" />
                                                <span className="font-medium text-sm">{log.user_name}</span>
                                                <span className="text-xs text-gray-500">•</span>
                                                <span className="text-sm font-semibold text-primary">{log.action}</span>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-2">{log.details}</p>
                                            <div className="flex items-center gap-1 text-xs text-gray-500">
                                                <MdAccessTime size="0.8rem" />
                                                <span>{formatTimestamp(log.timestamp)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <MdHistory className="mx-auto text-gray-400 mb-4" size="3rem" />
                            <p className="text-gray-600 text-sm">
                                {searchTerm ? 'No activities found matching your search.' : 'No activity logs found.'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ActivityLog;
