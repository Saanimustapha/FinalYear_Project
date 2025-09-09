import React from 'react'

const ScheduledExams: React.FC = () => {
    return (
        <div className="min-h-screen bg-gray-100">

            {/* Main Content */}
            <div className="container mx-auto mt-5 px-4">
                <h3 className="text-center mb-4 text-xl font-medium">
                    List of Scheduled Exams
                </h3>

                {/* Schedule Exam Button */}
                <div className="flex justify-start mb-3">
                    <a
                        href="/schedule-exams"
                        className="bg-blue-500 text-white px-4 py-2 rounded 
                       hover:bg-blue-600 transition-colors"
                    >
                        Schedule an Exam
                    </a>
                </div>

                {/* Table */}
                <div className="overflow-auto">
                    <table className="w-full border-collapse border border-gray-200 text-sm">
                        <thead>
                            <tr className="bg-blue-100 text-center">
                                <th className="border border-gray-200 px-2 py-2">
                                    Course Code
                                </th>
                                <th className="border border-gray-200 px-2 py-2">
                                    Course Title
                                </th>
                                <th className="border border-gray-200 px-2 py-2">Level</th>
                                <th className="border border-gray-200 px-2 py-2">Class Size</th>
                                <th className="border border-gray-200 px-2 py-2">Venue</th>
                                <th className="border border-gray-200 px-2 py-2">
                                    Class Schedule
                                </th>
                            </tr>
                        </thead>
                        <tbody className="text-center">
                            <tr>
                                <td className="border border-gray-200 px-2 py-2">CS101</td>
                                <td className="border border-gray-200 px-2 py-2">
                                    Introduction to Computer Science
                                </td>
                                <td className="border border-gray-200 px-2 py-2">100</td>
                                <td className="border border-gray-200 px-2 py-2">50</td>
                                <td className="border border-gray-200 px-2 py-2">Huawei Lab</td>
                                <td className="border border-gray-200 px-2 py-2">
                                    Mon & Wed, 10:00 AM - 12:00 PM
                                </td>
                            </tr>
                            <tr>
                                <td className="border border-gray-200 px-2 py-2">MA202</td>
                                <td className="border border-gray-200 px-2 py-2">
                                    Advanced Mathematics
                                </td>
                                <td className="border border-gray-200 px-2 py-2">200</td>
                                <td className="border border-gray-200 px-2 py-2">40</td>
                                <td className="border border-gray-200 px-2 py-2">
                                    Electronics Lab
                                </td>
                                <td className="border border-gray-200 px-2 py-2">
                                    Tue & Thu, 2:00 PM - 4:00 PM
                                </td>
                            </tr>
                            {/* Add more rows dynamically here if needed */}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default ScheduledExams
