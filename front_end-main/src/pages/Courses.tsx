import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { MdClose, MdEdit, MdDelete, MdAssignment, MdToggleOn, MdToggleOff } from 'react-icons/md';
import FormikAppTextInput from '../components/formik/FormikAppTextInput';
import FormikAppSubmit from '../components/formik/FormikAppSubmit';
import AppButton from '../components/AppButton';
import Modal from '../components/Modal';
import { useNotification } from '../contexts/NotificationProvider';
import FormikAppSelectInput from '../components/formik/FormikAppSelectInput';
import FormikAppAutocompleteInputWithId from '../components/formik/FormikAppAutocompleteInputWithId';
import { courseService, authService, lecturerCourseService } from '../api/services';
import { Course, CourseCreateRequest, AssignmentRequest } from '../api/types';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { handleApiError } from '../utils/errorHandler';
import Table from '../components/Table';
import ConfirmationModal from '../components/ConfirmationModal';
import { BiEdit, BiTrash } from 'react-icons/bi';

const validationSchema = Yup.object({
  code: Yup.string().required('Course code is required'),
  title: Yup.string().required('Title is required'),
  year_level: Yup.number().required('Year level is required'),
  description: Yup.string().required('Description is required'),
  credits: Yup.string()
    .required('Credits are required')
    .matches(/^\d+$/, 'Credits must be a valid number'),
});

const assignValidationSchema = Yup.object({
  course_id: Yup.string().required('Course is required'),
  lecturer_id: Yup.string().required('Lecturer is required'),
  semester: Yup.string().required('Semester is required'),
  year: Yup.number().required('Year is required'),
});

const Courses: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'inactive'>('active');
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

  // Fetch active courses for admin
  const { data: activeCourses, isLoading: activeCoursesLoading } = useQuery({
    queryKey: ['courses', 'active'],
    queryFn: async () => {
      console.log('Courses page - Fetching active courses');
      return courseService.getActiveCourses();
    },
    enabled: !!profile?.role && profile.role === 'admin',
  });

  // Fetch inactive courses for admin
  const { data: inactiveCourses, isLoading: inactiveCoursesLoading } = useQuery({
    queryKey: ['courses', 'inactive'],
    queryFn: async () => {
      console.log('Courses page - Fetching inactive courses');
      return courseService.getInactiveCourses();
    },
    enabled: !!profile?.role && profile.role === 'admin',
  });

  // Fetch lecturer courses for non-admin users
  const { data: lecturerCourses, isLoading: lecturerCoursesLoading } = useQuery({
    queryKey: ['lecturer-courses'],
    queryFn: async () => {
      console.log('Courses page - Lecturer: Fetching assigned courses');
      return lecturerCourseService.getLecturerCourses();
    },
    enabled: !!profile?.role && profile.role !== 'admin',
  });

  // Fetch all lecturers for assignment
  const { data: lecturers } = useQuery({
    queryKey: ['lecturers'],
    queryFn: authService.getAllLecturers,
    enabled: !!profile,
  });

  // Determine which courses to display and loading state
  const isAdmin = profile?.role === 'admin';
  const courses = isAdmin
    ? (activeTab === 'active' ? activeCourses : inactiveCourses)
    : lecturerCourses;
  const coursesLoading = isAdmin
    ? (activeTab === 'active' ? activeCoursesLoading : inactiveCoursesLoading)
    : lecturerCoursesLoading;

  console.log('Courses page - Profile:', profile);
  console.log('Courses page - User role:', profile?.role);
  console.log('Courses page - Is admin:', isAdmin);
  console.log('Courses page - Active tab:', activeTab);
  console.log('Courses page - Courses data:', courses);
  console.log('Courses page - Courses loading:', coursesLoading);

  const createCourseMutation = useMutation({
    mutationFn: async (formData: CourseCreateRequest) => {
      setErrorMessage('');
      return courseService.createCourse(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['lecturer-courses'] });
      showNotification({ renderObj: { midSection: 'Course created successfully' }, type: 'success' });
      setIsModalOpen(false);
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'create course');
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' });
      setErrorMessage(errorMessage);
    },
  });

  const updateCourseMutation = useMutation({
    mutationFn: async ({ courseId, data }: { courseId: string; data: any }) => {
      setErrorMessage('');
      return courseService.updateCourse(courseId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['lecturer-courses'] });
      showNotification({ renderObj: { midSection: 'Course updated successfully' }, type: 'success' });
      setIsEditModalOpen(false);
      setSelectedCourse(null);
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'update course');
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' });
      setErrorMessage(errorMessage);
    },
  });

  const deleteCourseMutation = useMutation({
    mutationFn: async (courseId: string) => {
      return courseService.deleteCourse(courseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['lecturer-courses'] });
      showNotification({ renderObj: { midSection: 'Course deleted successfully' }, type: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'delete course');
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' });
    },
  });

  const assignMutation = useMutation({
    mutationFn: async (formData: AssignmentRequest) => {
      setErrorMessage('');
      return courseService.assignCourse(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['lecturer-courses'] });
      showNotification({ renderObj: { midSection: 'Course assigned successfully' }, type: 'success' });
      setIsAssignModalOpen(false);
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'assign course');
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' });
      setErrorMessage(errorMessage);
    },
  });

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course);
    setIsEditModalOpen(true);
  };

  const handleDeleteCourse = (course: Course) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Delete Course',
      message: `Are you sure you want to delete the course "${course.title}"? This action cannot be undone.`,
      onConfirm: () => {
        deleteCourseMutation.mutate(course._id);
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
      },
      type: 'danger'
    });
  };

  const toggleCourseStatusMutation = useMutation({
    mutationFn: async (courseId: string) => {
      return courseService.toggleCourseStatus(courseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['lecturer-courses'] });
      showNotification({ renderObj: { midSection: 'Course status updated successfully' }, type: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'toggle course status');
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' });
    },
  });

  const handleToggleCourseStatus = (course: Course) => {
    const action = course.active ? 'deactivate' : 'activate';

    setConfirmationModal({
      isOpen: true,
      title: `${action.charAt(0).toUpperCase() + action.slice(1)} Course`,
      message: `Are you sure you want to ${action} the course "${course.title}"?`,
      onConfirm: () => {
        toggleCourseStatusMutation.mutate(course._id);
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
      },
      type: course.active ? 'warning' : 'success'
    });
  };

  // isAdmin is already defined above

  return (
    <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
      {/* Course Creation Modal */}
      <Modal isOpen={isModalOpen}>
        <div className="w-screen h-screen flex overflow-y-auto items-start pt-[2rem] justify-center bg-black/50 backdrop-blur py-[1rem]">
          <div className="flex flex-col gap-[0.625rem] w-full max-w-[40rem] bg-white rounded-[0.5rem] py-[1.5rem] px-[1.5rem]">
            <MdClose
              onClick={() => setIsModalOpen(false)}
              className="ml-auto cursor-pointer"
              size="1.5rem"
            />

            <div className="text-xl font-semibold mb-[1rem]">Create Course</div>

            {errorMessage && (
              <div className="border border-red-500 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                {errorMessage}
              </div>
            )}

            <Formik
              initialValues={{
                code: '',
                title: '',
                year_level: '',
                description: '',
                credits: '',
              }}
              validationSchema={validationSchema}
              onSubmit={(values, { setSubmitting, resetForm }) => {
                const formData = {
                  code: values.code,
                  title: values.title,
                  year_level: Number(values.year_level),
                  description: values.description,
                  credits: values.credits, // Keep as string
                };

                createCourseMutation.mutate(formData, {
                  onSettled: () => setSubmitting(false),
                  onSuccess: () => {
                    setIsModalOpen(false);
                    resetForm();
                  },
                });
              }}
            >
              {({ isSubmitting }) => (
                <Form>
                  <div className="flex flex-col gap-[1rem]">
                    <FormikAppTextInput name="code" label="Course Code" placeholder="SENG101" type="text" />
                    <FormikAppTextInput name="title" label="Title" placeholder="Calculus I" type="text" />
                    <FormikAppSelectInput name="year_level" label="Year Level" options={[
                      { value: 100, label: "100" },
                      { value: 200, label: "200" },
                      { value: 300, label: "300" },
                      { value: 400, label: "400" },
                    ]} />
                    <FormikAppTextInput name="description" label="Description" placeholder="Basic Calculus" type="text" />
                    <FormikAppTextInput name="credits" label="Credits" placeholder="4" type="text" />
                  </div>

                  <FormikAppSubmit
                    text="Submit"
                    widthClass="w-full mt-[3rem]"
                    disabled={isSubmitting || createCourseMutation.isPending}
                  />
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </Modal>

      {/* Assign Course to Lecturer Modal */}
      <Modal isOpen={isAssignModalOpen}>
        <div className="w-screen h-screen flex overflow-y-auto items-start pt-[2rem] justify-center bg-black/50 backdrop-blur py-[1rem]">
          <div className="flex flex-col gap-[0.625rem] w-full max-w-[40rem] bg-white rounded-[0.5rem] py-[1.5rem] px-[1.5rem]">
            <MdClose
              onClick={() => setIsAssignModalOpen(false)}
              className="ml-auto cursor-pointer"
              size="1.5rem"
            />

            <div className="text-xl font-semibold mb-[1rem]">Assign Course to Lecturer</div>

            {errorMessage && (
              <div className="border border-red-500 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                {errorMessage}
              </div>
            )}

            <Formik
              initialValues={{
                course_id: '',
                lecturer_id: '',
                semester: '',
                year: new Date().getFullYear(),
              }}
              validationSchema={assignValidationSchema}
              onSubmit={(values, { setSubmitting, resetForm }) => {
                assignMutation.mutate(values, {
                  onSettled: () => setSubmitting(false),
                  onSuccess: () => {
                    setIsAssignModalOpen(false);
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
                    options={inactiveCourses?.map((c: any) => ({ id: c._id, label: c.title })) || []}
                    onSelect={(item) => setFieldValue('course_id', item.id)}
                  />
                  <FormikAppAutocompleteInputWithId
                    name="lecturer_id"
                    label="Lecturer"
                    placeholder="Select lecturer"
                    options={lecturers?.map((l: any) => ({ id: l._id, label: l.full_name })) || []}
                    onSelect={(item) => setFieldValue('lecturer_id', item.id)}
                  />
                  <FormikAppSelectInput
                    name="semester"
                    label="Semester"
                    options={[
                      { value: 'first', label: 'First' },
                      { value: 'second', label: 'Second' },
                    ]}
                  />
                  <FormikAppTextInput name="year" label="Year" placeholder="2025" type="number" />

                  <FormikAppSubmit
                    text="Submit"
                    widthClass="w-full mt-[3rem]"
                    disabled={isSubmitting || assignMutation.isPending}
                  />
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </Modal>

      {/* Edit Course Modal */}
      <Modal isOpen={isEditModalOpen}>
        <div className="w-screen h-screen flex overflow-y-auto items-start pt-[2rem] justify-center bg-black/50 backdrop-blur py-[1rem]">
          <div className="flex flex-col gap-[0.625rem] w-full max-w-[40rem] bg-white rounded-[0.5rem] py-[1.5rem] px-[1.5rem]">
            <MdClose
              onClick={() => {
                setIsEditModalOpen(false);
                setSelectedCourse(null);
              }}
              className="ml-auto cursor-pointer"
              size="1.5rem"
            />

            <div className="text-xl font-semibold mb-[1rem]">Edit Course</div>

            {errorMessage && (
              <div className="border border-red-500 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                {errorMessage}
              </div>
            )}

            {selectedCourse && (
              <Formik
                initialValues={{
                  title: selectedCourse.title,
                  year_level: selectedCourse.year_level.toString(),
                  description: selectedCourse.description,
                  credits: selectedCourse.credits.toString(),
                }}
                validationSchema={Yup.object({
                  title: Yup.string().required('Title is required'),
                  year_level: Yup.number().required('Year level is required'),
                  description: Yup.string().required('Description is required'),
                  credits: Yup.string()
                    .required('Credits are required')
                    .matches(/^\d+$/, 'Credits must be a valid number'),
                })}
                onSubmit={(values, { setSubmitting }) => {
                  const formData = {
                    title: values.title,
                    year_level: Number(values.year_level),
                    description: values.description,
                    credits: values.credits, // Keep as string
                  };

                  updateCourseMutation.mutate(
                    { courseId: selectedCourse._id, data: formData },
                    {
                      onSettled: () => setSubmitting(false),
                    }
                  );
                }}
              >
                {({ isSubmitting }) => (
                  <Form>
                    <div className="flex flex-col gap-[1rem]">
                      <FormikAppTextInput name="title" label="Title" placeholder="Calculus I" type="text" />
                      <FormikAppSelectInput name="year_level" label="Year Level" options={[
                        { value: 100, label: "100" },
                        { value: 200, label: "200" },
                        { value: 300, label: "300" },
                        { value: 400, label: "400" },
                      ]} />
                      <FormikAppTextInput name="description" label="Description" placeholder="Basic Calculus" type="text" />
                      <FormikAppTextInput name="credits" label="Credits" placeholder="4" type="text" />
                    </div>

                    <FormikAppSubmit
                      text="Update"
                      widthClass="w-full mt-[3rem]"
                      disabled={isSubmitting || updateCourseMutation.isPending}
                    />
                  </Form>
                )}
              </Formik>
            )}
          </div>
        </div>
      </Modal>

      <div className="mt-6">
        <div className="text-left">
          <h3 className="text-lg font-semibold text-headertext">Courses</h3>
          <p className="text-subtext text-sm mt-1">Manage course offerings and track course assignments</p>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded">
        <div className="border-b border-gray-200 p-4">

          {/* Tabs for Admin */}
          {isAdmin && (
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab('active')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'active'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
              >
                Active Courses ({activeCourses?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('inactive')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'inactive'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
              >
                Inactive Courses ({inactiveCourses?.length || 0})
              </button>
            </div>
          )}
        </div>
        {coursesLoading ? (
          <div className="text-center py-8 bg-white shadow-sm rounded">
            <div className="p-4 text-sm">Loading courses...</div>
          </div>
        ) : courses && courses.length > 0 ? (
          <div className='p-4'>
            <Table
              columns={isAdmin
                ? ['code', 'title', 'year_level', 'credits', 'status', 'actions']
                : ['title', 'lecturer_name', 'year', 'semester']
              }
              columnNames={isAdmin
                ? ['Code', 'Title', 'Year Level', 'Credits', 'Status', 'Actions']
                : ['Course', 'Lecturer', 'Year', 'Semester']
              }
              rows={courses.map((course: any) => {
                const isAdminView = profile?.role === 'admin';

                if (isAdminView) {
                  return {
                    code: course.code,
                    title: course.title,
                    year_level: course.year_level,
                    credits: course.credits,
                    status: (
                      <span className={`px-2 py-1 rounded-full text-xs ${course.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                        {course.active ? 'Active' : 'Inactive'}
                      </span>
                    ),
                    actions: (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditCourse(course)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded"
                          title="Edit course"
                        >
                          <BiEdit size="1rem" />
                        </button>
                        {/* <button
                        onClick={() => handleToggleCourseStatus(course)}
                        className={`p-1 rounded ${
                          course.active
                            ? 'text-orange-600 hover:text-orange-800'
                            : 'text-green-600 hover:text-green-800'
                        }`}
                        title={course.active ? 'Deactivate course' : 'Activate course'}
                      >
                        {course.active ? <MdToggleOff size="1rem" /> : <MdToggleOn size="1rem" />}
                      </button> */}
                        <button
                          onClick={() => handleDeleteCourse(course)}
                          className="text-red-600 hover:text-red-800 p-1 rounded"
                          title="Delete course"
                        >
                          <BiTrash size="1rem" />
                        </button>
                      </div>
                    ),
                    _originalCourse: course // Store original course data
                  };
                } else {
                  return {
                    title: course.course_title,
                    lecturer_name: course.lecturer_name,
                    year: course.year,
                    semester: (
                      <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 capitalize">
                        {course.semester}
                      </span>
                    )
                  };
                }
              })}
              searchColumnName="title"
              numPerPage={10}
              actionsColumn={isAdmin}
              besideSearchComponent={
                <div className="flex gap-2 ml-auto">
                  {isAdmin ? (
                    <>
                      <AppButton onClick={() => setIsModalOpen(true)} alt widthClass="text-xs font-medium" text="Create course" />
                      <AppButton onClick={() => setIsAssignModalOpen(true)} alt widthClass="text-xs font-medium" text="Assign course" />
                    </>
                  ) : (
                    <button
                      onClick={() => navigate('/u/course-registration')}
                      className="bg-primary-dark hover:bg-primary text-white text-xs font-medium px-3 py-2 rounded flex items-center gap-1 transition-colors"
                    >
                      <MdAssignment size="0.9rem" />
                      Register for Courses
                    </button>
                  )}
                </div>
              }
            />
          </div>
        ) : (
          <div className="bg-white shadow-sm rounded">
            <div className="p-4">
              <div className="text-center py-12">
                <p className="text-gray-600 text-sm mb-4">
                  {isAdmin ? `No ${activeTab} courses found` : 'No courses registered yet'}
                </p>
                {!isAdmin && (
                  <button
                    onClick={() => navigate('/u/course-registration')}
                    className="bg-primary-dark hover:bg-primary text-white text-sm font-medium px-4 py-2 rounded flex items-center gap-2 transition-colors mx-auto"
                  >
                    <MdAssignment size="1rem" />
                    Register for Courses
                  </button>
                )}
              </div>
            </div>
          </div>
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
        confirmText={confirmationModal.type === 'danger' ? 'Delete' : 'Confirm'}
        isLoading={deleteCourseMutation.isPending || toggleCourseStatusMutation.isPending}
      />
    </div>
  );
};

export default Courses;
