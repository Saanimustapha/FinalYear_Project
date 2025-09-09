import React, { useState } from 'react'

const ClassRegistration: React.FC = () => {
    // Form state
    const [courseCode, setCourseCode] = useState('')
    const [courseTitle, setCourseTitle] = useState('')
    const [level, setLevel] = useState('')
    const [classSize, setClassSize] = useState<number | ''>('')
    const [classVenue, setClassVenue] = useState('')
    const [classDate, setClassDate] = useState('')
    const [startTime, setStartTime] = useState('')
    const [endTime, setEndTime] = useState('')

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        // Process or save data
        alert('Class registered successfully!')
    }

    return (
        <div className="min-h-screen bg-gray-100">        

            {/* Registration Form */}
            <div className="container mx-auto mt-5 px-4">
                <div className="flex justify-center">
                    <div className="w-full max-w-md">
                        <div className="bg-white shadow rounded">
                            <div className="bg-blue-500 text-white text-center rounded-t p-4">
                                <h4 className="text-lg font-semibold">
                                    Class Registration
                                </h4>
                            </div>
                            <div className="p-6">
                                <form onSubmit={handleSubmit}>
                                    {/* Course Code */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="courseCode"
                                            className="block mb-1 font-medium"
                                        >
                                            Course Code
                                        </label>
                                        <input
                                            type="text"
                                            id="courseCode"
                                            value={courseCode}
                                            onChange={(e) => setCourseCode(e.target.value)}
                                            placeholder="Enter the course code"
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Course Title */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="courseTitle"
                                            className="block mb-1 font-medium"
                                        >
                                            Course Title
                                        </label>
                                        <input
                                            type="text"
                                            id="courseTitle"
                                            value={courseTitle}
                                            onChange={(e) => setCourseTitle(e.target.value)}
                                            placeholder="Enter the course title"
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Level */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="level"
                                            className="block mb-1 font-medium"
                                        >
                                            Level
                                        </label>
                                        <select
                                            id="level"
                                            value={level}
                                            onChange={(e) => setLevel(e.target.value)}
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        >
                                            <option value="" disabled>
                                                Select the level
                                            </option>
                                            <option value="100">100</option>
                                            <option value="200">200</option>
                                            <option value="300">300</option>
                                            <option value="400">400</option>
                                        </select>
                                    </div>

                                    {/* Class Size */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="classSize"
                                            className="block mb-1 font-medium"
                                        >
                                            Class Size
                                        </label>
                                        <input
                                            type="number"
                                            id="classSize"
                                            value={classSize}
                                            onChange={(e) =>
                                                setClassSize(
                                                    e.target.value ? Number(e.target.value) : '',
                                                )
                                            }
                                            placeholder="Enter the class size"
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Class Venue */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="classVenue"
                                            className="block mb-1 font-medium"
                                        >
                                            Class Venue
                                        </label>
                                        <input
                                            type="text"
                                            id="classVenue"
                                            value={classVenue}
                                            onChange={(e) => setClassVenue(e.target.value)}
                                            placeholder="Enter class venue"
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Class Date */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="classDate"
                                            className="block mb-1 font-medium"
                                        >
                                            Class Date
                                        </label>
                                        <input
                                            type="date"
                                            id="classDate"
                                            value={classDate}
                                            onChange={(e) => setClassDate(e.target.value)}
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Start Time */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="startTime"
                                            className="block mb-1 font-medium"
                                        >
                                            Start Time
                                        </label>
                                        <input
                                            type="time"
                                            id="startTime"
                                            value={startTime}
                                            onChange={(e) => setStartTime(e.target.value)}
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* End Time */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="endTime"
                                            className="block mb-1 font-medium"
                                        >
                                            End Time
                                        </label>
                                        <input
                                            type="time"
                                            id="endTime"
                                            value={endTime}
                                            onChange={(e) => setEndTime(e.target.value)}
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        className="w-full bg-blue-500 text-white py-2 px-4 rounded
                               hover:bg-blue-600 transition-colors font-medium"
                                    >
                                        Register Class
                                    </button>

                                    <div className="text-center mt-3">
                                        <a
                                            href="#index.html"
                                            className="text-blue-500 hover:text-blue-600"
                                        >
                                            Back to Home
                                        </a>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ClassRegistration
