import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { MdClose, MdCheckCircle, MdCancel, MdDelete, MdAssignment } from 'react-icons/md';
import FormikAppSelectInput from '../components/formik/FormikAppSelectInput';
import FormikAppAutocompleteInputWithId from '../components/formik/FormikAppAutocompleteInputWithId';
import FormikAppSubmit from '../components/formik/FormikAppSubmit';
import AppButton from '../components/AppButton';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import Table from '../components/Table';
import { useNotification } from '../contexts/NotificationProvider';
import { courseService, lecturerCourseService } from '../api/services';
import { AssignmentRequest } from '../api/types';
import { useAuthStore } from '../store/useAuthStore';
import { handleApiError } from '../utils/errorHandler';
import { BiCheckDouble, BiTrash } from 'react-icons/bi';

const registrationValidationSchema = Yup.object({
  course_id: Yup.string().required('Course is required'),
  semester: Yup.string().required('Semester is required'),
  year: Yup.number().required('Year is required'),
});

const CourseRegistration: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'my-courses' | 'all-registrations'>('my-courses');
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: 'warning' | 'danger' | 'success' | 'info';
    confirmText?: string;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => { },
  });

  const queryClient = useQueryClient();
  const { showNotification } = useNotification();
  const { profile } = useAuthStore();

  // Fetch active courses for registration
  const { data: courses, isLoading: coursesLoading } = useQuery({
    queryKey: ['courses', 'inactive'],
    queryFn: courseService.getInactiveCourses,
    enabled: !!profile,
  });

  // Fetch lecturer's registered courses
  const { data: myCourses, isLoading: myCoursesLoading } = useQuery({
    queryKey: ['my-courses'],
    queryFn: lecturerCourseService.getLecturerCourses,
    enabled: !!profile,
  });

  // Fetch all course registrations (for overview)
  const { data: allRegistrations, isLoading: allRegistrationsLoading } = useQuery({
    queryKey: ['all-course-registrations'],
    queryFn: lecturerCourseService.getAllCourseRegistrations,
    enabled: !!profile,
  });

  const registerCourseMutation = useMutation({
    mutationFn: async (formData: AssignmentRequest) => {
      setErrorMessage('');
      return lecturerCourseService.registerCourse(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-courses'] });
      queryClient.invalidateQueries({ queryKey: ['all-course-registrations'] });
      showNotification({ renderObj: { midSection: 'Course registered successfully' }, type: 'success' });
      setIsModalOpen(false);
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'register for course');
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' });
      setErrorMessage(errorMessage);
    },
  });

  const completeCourseMutation = useMutation({
    mutationFn: async (courseId: string) => {
      return lecturerCourseService.completeCourse(courseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-courses'] });
      queryClient.invalidateQueries({ queryKey: ['all-course-registrations'] });
      showNotification({ renderObj: { midSection: 'Course marked as completed' }, type: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'complete course');
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' });
    },
  });

  const deregisterCourseMutation = useMutation({
    mutationFn: lecturerCourseService.deregisterCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-courses'] });
      queryClient.invalidateQueries({ queryKey: ['all-course-registrations'] });
      showNotification({ renderObj: { midSection: 'Course deregistered successfully' }, type: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'deregister course');
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' });
    },
  });

  const handleCompleteCourse = (courseId: string, courseTitle: string) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Complete Course',
      message: `Are you sure you want to mark "${courseTitle}" as completed? This action cannot be undone.`,
      onConfirm: () => {
        completeCourseMutation.mutate(courseId);
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
      },
      type: 'warning',
      confirmText: 'Complete Course'
    });
  };

  const handleDeregisterCourse = (courseId: string, courseTitle: string) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Deregister Course',
      message: `Are you sure you want to deregister from "${courseTitle}"? This will remove your registration entirely.`,
      onConfirm: () => {
        deregisterCourseMutation.mutate(courseId);
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
      },
      type: 'danger',
      confirmText: 'Deregister'
    });
  };

  const isAdmin = profile?.role === 'admin';

  return (
    <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
      {/* Course Registration Modal */}
      <Modal isOpen={isModalOpen}>
        <div className="w-screen h-screen flex overflow-y-auto items-start pt-[2rem] justify-center bg-black/50 backdrop-blur py-[1rem]">
          <div className="flex flex-col gap-[0.625rem] w-full max-w-[40rem] bg-white rounded-[0.5rem] py-[1.5rem] px-[1.5rem]">
            <MdClose
              onClick={() => setIsModalOpen(false)}
              className="ml-auto cursor-pointer"
              size="1.5rem"
            />

            <div className="text-xl font-semibold mb-[1rem]">Register for Course</div>

            {errorMessage && (
              <div className="border border-red-500 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                {errorMessage}
              </div>
            )}

            <Formik
              initialValues={{
                course_id: '',
                semester: '',
                year: new Date().getFullYear(),
              }}
              validationSchema={registrationValidationSchema}
              onSubmit={(values, { setSubmitting, resetForm }) => {
                const formData = {
                  ...values,
                  lecturer_id: profile?._id || '',
                };

                registerCourseMutation.mutate(formData, {
                  onSettled: () => setSubmitting(false),
                  onSuccess: () => {
                    setIsModalOpen(false);
                    resetForm();
                  },
                });
              }}
            >
              {({ isSubmitting, setFieldValue }) => (
                <Form className="flex flex-col gap-[1rem]">
                  <FormikAppAutocompleteInputWithId
                    name="course_id"
                    label="Course"
                    placeholder="Select course"
                    options={courses?.map((c: any) => ({ id: c._id, label: `${c.code} - ${c.title}` })) || []}
                    onSelect={(item) => setFieldValue('course_id', item.id)}
                  />
                  <FormikAppSelectInput
                    name="semester"
                    label="Semester"
                    options={[
                      { value: 'first', label: 'First' },
                      { value: 'second', label: 'Second' },
                    ]}
                  />
                  <FormikAppSelectInput
                    name="year"
                    label="Year"
                    options={[
                      { value: new Date().getFullYear(), label: new Date().getFullYear().toString() },
                      { value: new Date().getFullYear() + 1, label: (new Date().getFullYear() + 1).toString() },
                    ]}
                  />

                  <FormikAppSubmit
                    text="Register"
                    widthClass="w-full mt-[3rem]"
                    disabled={isSubmitting || registerCourseMutation.isPending}
                  />
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </Modal>

      <div className="mt-6">
        <div className="text-left">
          <h3 className="text-lg font-semibold text-headertext">Course Registration</h3>
          <p className="text-subtext text-sm mt-1">Register for courses and manage your teaching assignments</p>
        </div>
      </div>

      {/* Course Registrations with Tabs */}
      <div className="bg-white shadow-sm rounded">
        <div className="border-b border-gray-200 p-4">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('my-courses')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'my-courses'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              My Courses ({myCourses?.length || 0})
            </button>
            {isAdmin && (
              <button
                onClick={() => setActiveTab('all-registrations')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'all-registrations'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
              >
                All Registrations ({allRegistrations?.length || 0})
              </button>
            )}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'my-courses' ? (
          myCoursesLoading ? (
            <div className="text-center py-8 bg-white shadow-sm rounded">
              <div className="p-4 text-sm">Loading your courses...</div>
            </div>
          ) : myCourses && myCourses.length > 0 ? (
            <div className='p-4'>
              <Table
                columns={['course_title', 'semester', 'year', 'actions']}
                columnNames={['Course', 'Semester', 'Year', 'Actions']}
                rows={myCourses.map((course: any) => ({
                  course_title: course.course_title,
                  semester: (
                    <span className="px-2 py-1 rounded-full text-xs bg-primary/10 text-primary capitalize">
                      {course.semester}
                    </span>
                  ),
                  year: course.year,
                  actions: (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCompleteCourse(course.course_id, course.course_title)}
                        className="px-3 py-1.5 rounded text-xs font-medium bg-green-100 text-green-700 hover:bg-green-200 transition-colors flex items-center gap-1"
                        title="Mark as completed"
                        disabled={completeCourseMutation.isPending || deregisterCourseMutation.isPending}
                      >
                        <BiCheckDouble size="1rem" />
                        Complete
                      </button>
                      <button
                        onClick={() => handleDeregisterCourse(course.course_id, course.course_title)}
                        className="px-3 py-1.5 rounded text-xs font-medium bg-red-100 text-red-700 hover:bg-red-200 transition-colors flex items-center gap-1"
                        title="Deregister from course"
                        disabled={completeCourseMutation.isPending || deregisterCourseMutation.isPending}
                      >
                        <BiTrash size="1rem" />
                        Deregister
                      </button>
                    </div>
                  )
                }))}
                searchColumnName="course_title"
                numPerPage={10}
                actionsColumn={true}
                besideSearchComponent={
                  <AppButton
                    onClick={() => setIsModalOpen(true)}
                    text="Register for Course"
                    alt
                    widthClass="ml-auto text-xs font-medium"
                  />}

              />
            </div>
          ) : (

            <div className="text-center py-12">
              <MdAssignment className="mx-auto text-gray-400 mb-4" size="3rem" />
              <p className="text-gray-600 text-sm mb-4">No courses registered yet</p>
              <AppButton
                onClick={() => setIsModalOpen(true)}
                text="Register for Course"
                alt
                widthClass="text-xs font-medium"
              />
            </div>
          )
        ) : (
          // All Registrations Tab (Admin only)
          allRegistrationsLoading ? (
            <div className="text-center py-8 bg-white shadow-sm rounded">
              <div className="p-4 text-sm">Loading all registrations...</div>
            </div>
          ) : allRegistrations && allRegistrations.length > 0 ? (
            <div className='p-4'>
              <Table
                columns={['course_title', 'lecturer_name', 'semester', 'year', 'actions']}
                columnNames={['Course', 'Lecturer', 'Semester', 'Year', 'Actions']}
                rows={allRegistrations.map((registration: any) => ({
                  course_title: registration.course_title,
                  lecturer_name: registration.lecturer_name,
                  semester: (
                    <span className="px-2 py-1 rounded-full text-xs bg-primary/10 text-primary capitalize">
                      {registration.semester}
                    </span>
                  ),
                  year: registration.year,
                  actions: (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDeregisterCourse(registration.course_id, registration.course_title)}
                        className="px-3 py-1.5 rounded text-xs font-medium bg-red-100 text-red-700 hover:bg-red-200 transition-colors flex items-center gap-1"
                        title="Deregister from course"
                        disabled={completeCourseMutation.isPending || deregisterCourseMutation.isPending}
                      >
                        <BiTrash size="1rem" />
                        Deregister
                      </button>
                    </div>
                  )
                }))}
                searchColumnName="course_title"
                numPerPage={10}
                actionsColumn={true}
                besideSearchComponent={
                  <AppButton
                    onClick={() => setIsModalOpen(true)}
                    text="Register for Course"
                    alt
                    widthClass="ml-auto text-xs font-medium"
                  />}
              />
            </div>
          ) : (
            <div className="bg-white shadow-sm rounded">
              <div className="p-4">
                <div className="text-center py-12">
                  <p className="text-gray-600 text-sm">No course registrations found</p>
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={() => setConfirmationModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmationModal.onConfirm}
        title={confirmationModal.title}
        message={confirmationModal.message}
        type={confirmationModal.type}
        confirmText={confirmationModal.confirmText || 'Confirm'}
        isLoading={completeCourseMutation.isPending || deregisterCourseMutation.isPending}
      />
    </div>
  );
};

export default CourseRegistration;
