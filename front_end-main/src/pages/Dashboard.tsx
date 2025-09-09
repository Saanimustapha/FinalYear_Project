import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import BarXLineXArea from '../components/graphs/BarXLineXArea'
import Table from '../components/Table'
import { MdEmojiPeople, MdPeople, MdSchool, MdCalendarToday, MdLocationOn, MdTrendingUp, MdFilterList } from 'react-icons/md'
import { FaThumbsUp, FaChartLine } from 'react-icons/fa'
import numeral from 'numeral'
import CustomDropdown from '../components/CustomDropDownComponent'
import { lecturerCourseService, classListService, scheduleService } from '../api/services'
import { useAuthStore } from '../store/useAuthStore'

const periodOptions = [
  { label: "Last 7 days", value: "last_7_days" },
  { label: "Last 30 days", value: "last_30_days" },
  { label: "This Quarter", value: "this_quarter" },
  { label: "This Year", value: "this_year" },
];

const divisionOptions = [
  { label: "Per day", value: "per_day" },
  { label: "Per week", value: "per_week" },
];

const Dashboard: React.FC = () => {
  const [selectedPeriodOption, setSelectedPeriodOption] = useState(periodOptions[0].value);
  const [selectedDivisionOption, setSelectedDivisionOption] = useState(divisionOptions[0].value);
  const [selectedCourse, setSelectedCourse] = useState<string>('');

  const { profile } = useAuthStore();

  // Fetch lecturer's courses
  const { data: lecturerCourses, isLoading: coursesLoading } = useQuery({
    queryKey: ['lecturer-courses'],
    queryFn: async () => {
      const pairings = await lecturerCourseService.getLecturerCourses();
      setSelectedCourse(pairings[0]?.course_code || '');
      return pairings
    },
    enabled: !!profile,
  });

  // Fetch schedules
  const { data: schedules } = useQuery({
    queryKey: ['schedules'],
    queryFn: scheduleService.getAllSchedules,
    enabled: !!profile,
  });

  console.log("schedules", schedules)

  // Get current course or first course
  const currentCourse = lecturerCourses?.find(course => course.course_code === selectedCourse);

  // Fetch class list for selected course
  const { data: classData } = useQuery({
    queryKey: ['class-list', currentCourse?.course_code],
    queryFn: () => classListService.getClassListByCourse(currentCourse?.course_code || ''),
    enabled: !!currentCourse?.course_code,
  });

  // Calculate statistics
  const totalStudents = classData?.students?.length || 0;
  const attendanceRate = 72; // This would come from attendance tracking
  const engagementRate = 60; // This would come from ML analysis

  return (
    <div className="flex-1 px-4 flex gap-4 flex-col bg-gray-100">
      {/* Enhanced Header */}
      <div className="mt-6">
        <div className="text-left">
          <h3 className="text-lg font-semibold text-headertext">Dashboard</h3>
          <p className="text-subtext text-sm mt-1">Monitor your course performance and student engagement</p>
        </div>
      </div>

      {/* Enhanced Filter Section */}
      <div className="bg-white shadow-sm rounded-lg border border-outline p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <MdFilterList className="text-primary text-base" />
            <span className="text-sm font-semibold text-headertext">Analytics Filters</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CustomDropdown
              options={periodOptions}
              selected={selectedPeriodOption}
              onSelect={setSelectedPeriodOption}
            />
            <CustomDropdown
              options={divisionOptions}
              selected={selectedDivisionOption}
              onSelect={setSelectedDivisionOption}
            />
          </div>
        </div>
      </div>

      {/* Enhanced Course Selection */}
      {lecturerCourses && lecturerCourses.length > 0 && (
        <div className="bg-white shadow-sm rounded-lg border border-outline p-4">
            <div className="flex items-center gap-2 mb-4">
              <MdSchool className="text-primary text-base" />
              <span className="text-sm font-semibold text-headertext">Course Overview</span>
              <div className="ml-auto">
                <CustomDropdown
                  options={lecturerCourses.map(course => ({
                    label: `${course.course_code} - ${course.course_title}`,
                    value: course.course_code
                  }))}
                  selected={selectedCourse || lecturerCourses[0].course_code}
                  onSelect={setSelectedCourse}
                />
              </div>
            </div>

            {/* Enhanced Course Info */}
            {currentCourse && (
              <div className="border-t border-outline pt-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="text-center p-3 bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                    <MdSchool className="text-primary text-lg mx-auto mb-1" />
                    <div className="text-xs text-subtext font-medium uppercase tracking-wide">Course</div>
                    <div className="font-semibold text-sm text-headertext">{currentCourse.course_code}</div>
                  </div>
                  <div className="text-center p-3 bg-gradient-to-br from-green/5 to-green/10 rounded-lg border border-green/20">
                    <MdCalendarToday className="text-green text-lg mx-auto mb-1" />
                    <div className="text-xs text-subtext font-medium uppercase tracking-wide">Semester</div>
                    <div className="font-semibold text-sm text-headertext capitalize">{currentCourse.semester} {currentCourse.year}</div>
                  </div>
                  <div className="text-center p-3 bg-gradient-to-br from-alt/5 to-alt/10 rounded-lg border border-alt/20">
                    <MdPeople className="text-alt text-lg mx-auto mb-1" />
                    <div className="text-xs text-subtext font-medium uppercase tracking-wide">Students</div>
                    <div className="font-semibold text-sm text-headertext">{totalStudents}</div>
                  </div>
                  {schedules?.find(s => s.course_id === currentCourse.course_id) && (
                    <div className="text-center p-3 bg-gradient-to-br from-orange/5 to-orange/10 rounded-lg border border-orange/20">
                      <MdLocationOn className="text-orange text-lg mx-auto mb-1" />
                      <div className="text-xs text-subtext font-medium uppercase tracking-wide">Venue</div>
                      <div className="font-semibold text-sm text-headertext">{schedules.find(s => s.course_id === currentCourse.course_id)?.venue}</div>
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>
      )}

      {/* Enhanced Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white shadow-lg rounded-xl p-4 border border-outline hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <p className="text-subtext text-sm font-semibold uppercase tracking-wide">Class Size</p>
                </div>
                <p className="text-xl font-bold text-headertext mb-1">{numeral(totalStudents).format("0,0")}</p>
                <p className="text-subtext text-xs">Total enrolled students</p>
              </div>
              <div className="bg-gradient-to-br from-primary/10 to-primary/20 rounded-xl p-3">
                <MdPeople className="text-primary text-lg" />
              </div>
            </div>
        </div>

        <div className="bg-white shadow-lg rounded-xl p-4 border border-outline hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 bg-alt rounded-full"></div>
                  <p className="text-subtext text-sm font-semibold uppercase tracking-wide">Attendance Rate</p>
                </div>
                <p className="text-xl font-bold text-headertext mb-1">{attendanceRate}%</p>
                <p className="text-subtext text-xs">Average class attendance</p>
              </div>
              <div className="bg-gradient-to-br from-alt/10 to-alt/20 rounded-xl p-3">
                <MdEmojiPeople className="text-alt text-lg" />
              </div>
            </div>
        </div>

        <div className="bg-white shadow-lg rounded-xl p-4 border border-outline hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 bg-green rounded-full"></div>
                  <p className="text-subtext text-sm font-semibold uppercase tracking-wide">Engagement Score</p>
                </div>
                <p className="text-xl font-bold text-headertext mb-1">{engagementRate}%</p>
                <p className="text-subtext text-xs">Student participation level</p>
              </div>
              <div className="bg-gradient-to-br from-green/10 to-green/20 rounded-xl p-3">
                <FaThumbsUp className="text-green text-lg" />
              </div>
            </div>
        </div>
      </div>

      {/* Enhanced Main Content Section */}
      <div className="grid grid-cols-1 gap-4">
        {/* Enhanced Analytics Chart */}
        <div className="">
            <div className="bg-white shadow-lg rounded-xl border border-outline overflow-hidden">
              <div className="border-b border-outline p-4 bg-gradient-to-r from-primary/5 to-alt/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="bg-primary/10 rounded-lg p-2">
                      <MdTrendingUp className="text-primary text-base" />
                    </div>
                    <div>
                      <h5 className="font-semibold text-headertext text-base">Engagement vs Attendance Trend</h5>
                      <p className="text-subtext text-sm">Track student participation over time</p>
                    </div>
                  </div>
                  <FaChartLine className="text-primary/60 text-lg" />
                </div>
              </div>
              <div className='p-4 relative bg-white h-[380px] flex flex-col gap-3'>
                <BarXLineXArea type={'area'} showLegend />
              </div>
            </div>
        </div>

        {/* Enhanced Students Table */}
        <div className="">
            <div className="bg-white shadow-lg rounded-xl border border-outline overflow-hidden">
              <div className="border-b border-outline p-4 bg-gradient-to-r from-alt/5 to-green/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="bg-alt/10 rounded-lg p-2">
                      <MdPeople className="text-alt text-base" />
                    </div>
                    <div>
                      <h5 className="font-semibold text-headertext text-base">Students Overview</h5>
                      <p className="text-subtext text-sm">
                        {classData?.students?.length || 0} students enrolled in this course
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {classData?.students && classData.students.length > 0 ? (
                <div className="p-4 mb-10">
                  <Table
                    columns={['name', 'student_id', 'level', 'engagement']}
                    columnNames={['Name', 'Student ID', 'Level', 'Engagement']}
                    rows={classData.students.map((student) => {
                      const engagementScore = Math.floor(Math.random() * 40) + 60;
                      return {
                        name: (
                          <div className="flex items-center gap-2">
                            {/* <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-white text-sm font-bold">
                              {student.name.charAt(0).toUpperCase()}
                            </div> */}
                            <span className="font-medium">{student.name}</span>
                          </div>
                        ),
                        student_id: (
                          <span className="text-gray-600 font-mono text-sm">{student.student_id}</span>
                        ),
                        level: (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                            {student.level || 'N/A'}
                          </span>
                        ),
                        engagement: (
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-green-500 h-2 rounded-full"
                                style={{ width: `${engagementScore}%` }}
                              ></div>
                            </div>
                            <span className="text-green-600 font-semibold text-sm">
                              {engagementScore}%
                            </span>
                          </div>
                        )
                      };
                    })}
                    searchColumnName="name"
                    numPerPage={8}
                  />
                </div>
              ) : (
                <div className="p-8 text-center">
                  <MdPeople className="text-gray-300 text-4xl mx-auto mb-4" />
                  <p className="text-gray-500 text-lg font-medium">
                    {coursesLoading ? 'Loading students...' : 'No students enrolled'}
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    Students will appear here once they enroll in this course
                  </p>
                </div>
              )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard
