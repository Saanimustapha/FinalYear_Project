import React, { useState } from 'react'

const ScheduleExams: React.FC = () => {
    // Local state for form inputs
    const [courseCode, setCourseCode] = useState('')
    const [courseTitle, setCourseTitle] = useState('')
    const [level, setLevel] = useState('')
    const [classSize, setClassSize] = useState<number | ''>('')
    const [examVenue, setExamVenue] = useState('')
    const [examDate, setExamDate] = useState('')
    const [examStartTime, setExamStartTime] = useState('')
    const [examEndTime, setExamEndTime] = useState('')

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        // Validate & submit data
        alert('Exam scheduled successfully!')
    }

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Exam Scheduling Form */}
            <div className="container mx-auto mt-5 px-4">
                <div className="flex justify-center">
                    <div className="w-full max-w-md">
                        <div className="bg-white shadow rounded">
                            <div className="bg-blue-500 text-white text-center rounded-t p-4">
                                <h4 className="text-lg font-semibold">Schedule Exams</h4>
                            </div>
                            <div className="p-6">
                                <form onSubmit={handleSubmit}>
                                    {/* Course Code */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="courseCode"
                                            className="block font-medium mb-1"
                                        >
                                            Course Code
                                        </label>
                                        <input
                                            type="text"
                                            id="courseCode"
                                            placeholder="Enter course code"
                                            value={courseCode}
                                            onChange={(e) => setCourseCode(e.target.value)}
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Course Title */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="courseTitle"
                                            className="block font-medium mb-1"
                                        >
                                            Course Title
                                        </label>
                                        <input
                                            type="text"
                                            id="courseTitle"
                                            placeholder="Enter course title"
                                            value={courseTitle}
                                            onChange={(e) => setCourseTitle(e.target.value)}
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Level */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="level"
                                            className="block font-medium mb-1"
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
                                            className="block font-medium mb-1"
                                        >
                                            Class Size
                                        </label>
                                        <input
                                            type="number"
                                            id="classSize"
                                            placeholder="Enter class size"
                                            value={classSize}
                                            onChange={(e) =>
                                                setClassSize(
                                                    e.target.value ? Number(e.target.value) : '',
                                                )
                                            }
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Exam Venue */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="examVenue"
                                            className="block font-medium mb-1"
                                        >
                                            Exam Venue
                                        </label>
                                        <input
                                            type="text"
                                            id="examVenue"
                                            placeholder="Enter exam venue"
                                            value={examVenue}
                                            onChange={(e) => setExamVenue(e.target.value)}
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Exam Date */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="examDate"
                                            className="block font-medium mb-1"
                                        >
                                            Exam Date
                                        </label>
                                        <input
                                            type="date"
                                            id="examDate"
                                            value={examDate}
                                            onChange={(e) => setExamDate(e.target.value)}
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Start Time */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="examStartTime"
                                            className="block font-medium mb-1"
                                        >
                                            Start Time
                                        </label>
                                        <input
                                            type="time"
                                            id="examStartTime"
                                            value={examStartTime}
                                            onChange={(e) => setExamStartTime(e.target.value)}
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* End Time */}
                                    <div className="mb-4">
                                        <label
                                            htmlFor="examEndTime"
                                            className="block font-medium mb-1"
                                        >
                                            End Time
                                        </label>
                                        <input
                                            type="time"
                                            id="examEndTime"
                                            value={examEndTime}
                                            onChange={(e) => setExamEndTime(e.target.value)}
                                            required
                                            className="w-full border border-gray-300 rounded py-2 px-3
                                 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        // type="submit"
                                        className="w-full bg-blue-500 text-white py-2 px-4 rounded
                               hover:bg-blue-600 transition-colors font-medium"
                                    >
                                        Schedule Exam
                                    </button>

                                    <div className="text-center mt-3">
                                        <a href="/home" className="text-blue-500 hover:text-blue-600">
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

export default ScheduleExams
