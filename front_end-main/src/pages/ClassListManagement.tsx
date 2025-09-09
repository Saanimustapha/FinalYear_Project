import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MdPeople } from 'react-icons/md';
import { useNotification } from '../contexts/NotificationProvider';
import { classListService, lecturerCourseService } from '../api/services';
import { useAuthStore } from '../store/useAuthStore';

import Table from '../components/Table';
import ConfirmationModal from '../components/ConfirmationModal';
import { handleApiError } from '../utils/errorHandler';
import { BiTrash } from 'react-icons/bi';
import AppButton from '../components/AppButton';
import { useNavigate } from 'react-router-dom';

const ClassListManagement: React.FC = () => {
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: 'warning' | 'danger' | 'success' | 'info';
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => { },
  });

  const queryClient = useQueryClient();
  const { showNotification } = useNotification();
  const { profile } = useAuthStore();
  const navigate = useNavigate();

  // Fetch lecturer's courses
  const { data: myCourses, isLoading: myCoursesLoading } = useQuery({
    queryKey: ['my-courses'],
    queryFn: lecturerCourseService.getLecturerCourses,
    enabled: !!profile,
  });

  // Fetch class list for selected course
  const { data: classList, isLoading: classListLoading, refetch: refetchClassList } = useQuery({
    queryKey: ['class-list', selectedCourse],
    queryFn: () => classListService.getClassListByCourse(selectedCourse),
    enabled: !!selectedCourse,
  });

  const removeStudentMutation = useMutation({
    mutationFn: async ({ courseCode, studentId }: { courseCode: string; studentId: string }) => {
      return classListService.removeStudentFromCourse(courseCode, studentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['class-list', selectedCourse] });
      showNotification({ renderObj: { midSection: 'Student removed successfully' }, type: 'success' });
      refetchClassList();
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'remove student');
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' });
    },
  });

  const handleRemoveStudent = (studentId: string, studentName: string) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Remove Student',
      message: `Are you sure you want to remove ${studentName} (${studentId}) from this course? This action cannot be undone.`,
      onConfirm: () => {
        removeStudentMutation.mutate({ courseCode: selectedCourse, studentId });
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
      },
      type: 'danger'
    });
  };

  // Get course code from course data (now included in API response)
  const getCourseCode = (course: any): string => {
    return course.course_code || 'N/A';
  };

  // Transform students data for the Table component
  const transformedStudents = classList?.students?.map(student => ({
    student_id: student.student_id,
    name: student.name,
    level: student.level || 'N/A',
    actions: student, // Pass the full student object for actions
  })) || [];

  return (
    <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
      <div className="mt-6">
        <div className="text-left">
          <h3 className="text-lg font-semibold text-headertext">Class List Management</h3>
          <p className="text-subtext text-sm mt-1">View and manage students enrolled in your courses</p>
        </div>
      </div>

      {/* Course Selection */}
      <div className="bg-white shadow-sm rounded">
        <div className="border-b border-gray-200 p-4">
          <h5 className="font-semibold">Select Course</h5>
        </div>
        <div className="p-4">
          {myCoursesLoading ? (
            <div className="text-center py-4 text-sm">Loading your courses...</div>
          ) : myCourses && myCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myCourses.map((course, index) => {
                const courseCode = getCourseCode(course);
                return (
                  <div
                    key={index}
                    onClick={() => setSelectedCourse(courseCode)}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${selectedCourse === courseCode
                        ? 'border-primary bg-primary/5'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                  >
                    <div className="font-medium text-sm">
                      {courseCode} - {course.course_title}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {course.semester} semester, {course.year}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className='flex flex-col gap-4 items-center'>
              <div className="text-gray-600 text-center text-sm">
                No courses registered. Please register for courses first.
              </div>
              <AppButton onClick={() => navigate('/u/course-registration')} alt widthClass="text-xs font-medium mx-auto" text="Go to Course Registration" />
            </div>
          )}
        </div>
      </div>

      {/* Class List Display */}
      {selectedCourse && (
        classListLoading ? (
          <div className="text-center py-8 bg-white shadow-sm rounded">
            <div className="p-4 text-sm">Loading class list...</div>
          </div>
        ) : classList && transformedStudents.length > 0 ? (
          <Table
            columns={['student_id', 'name', 'level', 'actions']}
            columnNames={['Student ID', 'Name', 'Level', 'Actions']}
            rows={transformedStudents.map(student => ({
              ...student,
              actions: (
                <button
                  onClick={() => handleRemoveStudent(student.actions.student_id, student.actions.name)}
                  className="text-red-600 hover:text-red-800 flex items-center gap-1 p-1 rounded"
                  title="Remove student"
                  disabled={removeStudentMutation.isPending}
                >
                  <BiTrash size="1rem" />
                  Remove
                </button>
              )
            }))}
            searchColumnName="name"
            numPerPage={10}
            actionsColumn={true}
            besideSearchComponent={
              <div className="ml-auto">
                <h5 className="font-semibold text-sm">
                  Class List - {selectedCourse} ({transformedStudents.length} students)
                </h5>
              </div>
            }
          />
        ) : classList && classList.students?.length === 0 ? (
          <div className="bg-white shadow-sm rounded">
            <div className="p-4">
              <div className="text-center py-12">
                <MdPeople className="mx-auto text-gray-400 mb-4" size="3rem" />
                <p className="text-gray-600 text-sm mb-4">No students enrolled in this course</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white shadow-sm rounded">
            <div className="p-4">
              <div className="text-center py-12">
                <MdPeople className="mx-auto text-gray-400 mb-4" size="3rem" />
                <p className="text-gray-600 text-sm">
                  {classList ? 'No students found' : 'Failed to load class list'}
                </p>
              </div>
            </div>
          </div>
        )
      )}

      {!selectedCourse && (
        <div className="bg-white shadow-sm rounded p-8 text-center text-gray-500">
          <MdPeople size="3rem" className="mx-auto mb-4 text-gray-300" />
          <p className="text-gray-600 text-sm mb-4">
            Select a course above to view and manage its class list
          </p>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={() => setConfirmationModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmationModal.onConfirm}
        title={confirmationModal.title}
        message={confirmationModal.message}
        type={confirmationModal.type}
        confirmText="Remove Student"
        isLoading={removeStudentMutation.isPending}
      />
    </div>
  );
};

export default ClassListManagement;
