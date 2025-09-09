import React from 'react'

const ExamAnalytics: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100">

      {/* Main Container */}
      <div className="container mx-auto mt-4 px-4">
        {/* Header Section */}
        <div className="mb-4 text-center">
          <h3 className="text-xl font-medium">Exam Analytics</h3>
        </div>

        {/* Exam Attendance and Score Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-white shadow-sm rounded text-center p-4">
            <h5 className="text-lg font-medium">Exam Attendance</h5>
            <h2 className="text-blue-500 text-3xl font-bold mt-2">85%</h2>
          </div>
          <div className="bg-white shadow-sm rounded text-center p-4">
            <h5 className="text-lg font-medium">Average Score</h5>
            <h2 className="text-green-500 text-3xl font-bold mt-2">78%</h2>
          </div>
        </div>

        {/* Main Content Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Exam Data Table */}
          <div className="bg-white shadow-sm rounded">
            <div className="border-b border-gray-200 p-4">
              <h5 className="font-medium">Exam Attendance Details</h5>
            </div>
            <div className="p-4 overflow-auto">
              <table className="w-full border border-gray-200 text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border px-2 py-2 text-left">Names</th>
                    <th className="border px-2 py-2 text-left">ID</th>
                    <th className="border px-2 py-2 text-left">Attendance</th>
                    <th className="border px-2 py-2 text-left">Score</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border px-2 py-2">John Doe</td>
                    <td className="border px-2 py-2">12345</td>
                    <td className="border px-2 py-2">Present</td>
                    <td className="border px-2 py-2">85%</td>
                  </tr>
                  <tr>
                    <td className="border px-2 py-2">Jane Smith</td>
                    <td className="border px-2 py-2">67890</td>
                    <td className="border px-2 py-2">Absent</td>
                    <td className="border px-2 py-2">-</td>
                  </tr>
                  {/* Add more rows if needed */}
                </tbody>
              </table>
            </div>
          </div>

          {/* Exam Details and Score Distribution */}
          <div>
            {/* Exam Details */}
            <div className="bg-white shadow-sm rounded mb-4 p-4">
              <h5 className="font-medium">CPEN 307: Operating Systems</h5>
              <p className="mt-2">Lecturer: Gifty Osei</p>
              <p>Venue: EW - S2</p>
              <p>Exam Date: 12th Jan 2025</p>
            </div>

            {/* Score Distribution */}
            <div className="bg-white shadow-sm rounded">
              <div className="border-b border-gray-200 p-4">
                <h5 className="font-medium">Score Distribution</h5>
              </div>
              <div className="p-4">
                <img
                  src="score_distribution_placeholder.png"
                  alt="Score Distribution Graph"
                  className="w-full h-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ExamAnalytics
