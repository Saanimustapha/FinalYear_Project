import React, { useState } from 'react';
import { Formik, Form, FieldArray } from 'formik';
import * as Yup from 'yup';
import { MdClose, MdCalendarToday, MdLocationOn, MdAccessTime } from 'react-icons/md';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import AppButton from '../components/AppButton';
import FormikAppTextInput from '../components/formik/FormikAppTextInput';
import FormikAppSelectInput from '../components/formik/FormikAppSelectInput';
import FormikAppSubmit from '../components/formik/FormikAppSubmit';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNotification } from '../contexts/NotificationProvider';
import { scheduleService, lecturerCourseService } from '../api/services';
import { useAuthStore } from '../store/useAuthStore';
import { ScheduleCreateRequest, DaySchedule } from '../api/types';
import { BiTrash } from 'react-icons/bi';
import FormikAppAutocompleteInputWithId from '../components/formik/FormikAppAutocompleteInputWithId';

const validationSchema = Yup.object({
  course_id: Yup.string().required('Course is required'),
  venue: Yup.string().required('Venue is required'),
  schedule: Yup.array().of(
    Yup.object({
      day: Yup.string().required('Day is required'),
      start_time: Yup.string().required('Start time is required'),
      end_time: Yup.string().required('End time is required'),
    })
  ).min(1, 'At least one schedule item is required'),
});

const dayOptions = [
  { value: 'Monday', label: 'Monday' },
  { value: 'Tuesday', label: 'Tuesday' },
  { value: 'Wednesday', label: 'Wednesday' },
  { value: 'Thursday', label: 'Thursday' },
  { value: 'Friday', label: 'Friday' },
  { value: 'Saturday', label: 'Saturday' },
  { value: 'Sunday', label: 'Sunday' },
];



const Schedule: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'my-schedules' | 'all-schedules'>('my-schedules');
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

  const { showNotification } = useNotification();
  const queryClient = useQueryClient();
  const { profile } = useAuthStore();

  // Determine if user is admin
  const isAdmin = profile?.role === 'admin';

  // Fetch lecturer courses
  const { data: lecturerCourses } = useQuery({
    queryKey: ['lecturer-courses'],
    queryFn: lecturerCourseService.getLecturerCourses,
    enabled: !!profile,
  });

  console.log('Schedule page - Lecturer courses:', lecturerCourses);
  console.log('Schedule page - User role:', profile?.role);
  console.log('Schedule page - Is admin:', isAdmin);

  // Fetch all schedules (for admins)
  const { data: all_schedules, isLoading: all_schedulesLoading } = useQuery({
    queryKey: ['schedules', 'all'],
    queryFn: scheduleService.getAllSchedules,
    enabled: isAdmin,
  });

  // Fetch my schedules
  const { data: my_schedules, isLoading: my_schedulesLoading } = useQuery({
    queryKey: ['schedules', 'me'],
    queryFn: () => scheduleService.getMySchedules(profile?.id || ''),
    enabled: !!profile?.id,
  });

  const createScheduleMutation = useMutation({
    mutationFn: async (data: ScheduleCreateRequest) => {
      setErrorMessage('');
      return scheduleService.createSchedule(data);
    },
    onSuccess: () => {
      showNotification({ renderObj: { midSection: 'Schedule created successfully' }, type: 'success' });
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      setIsModalOpen(false);
    },
    onError: (error: any) => {
      console.error(error);
      const e = error?.response?.data?.detail || error?.message || 'Failed. Please try again.';
      showNotification({ renderObj: { midSection: e }, type: 'failure' });
      setErrorMessage(e);
    },
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: scheduleService.deleteSchedule,
    onSuccess: () => {
      showNotification({ renderObj: { midSection: 'Schedule deleted successfully' }, type: 'success' });
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
    onError: (error: any) => {
      console.error(error);
      const e = error?.response?.data?.detail || error?.message || 'Failed to delete schedule.';
      showNotification({ renderObj: { midSection: e }, type: 'failure' });
    },
  });

  const handleDeleteSchedule = (scheduleId: string, courseTitle: string) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Delete Schedule',
      message: `Are you sure you want to delete the schedule for "${courseTitle}"? This action cannot be undone.`,
      onConfirm: () => {
        deleteScheduleMutation.mutate(scheduleId);
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
      },
      type: 'danger'
    });
  };

  return (
    <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
      <Modal isOpen={isModalOpen}>
        <div className="w-screen h-screen flex overflow-y-auto items-start pt-[2rem] justify-center bg-black/50 backdrop-blur py-[1rem]">
          <div className="flex flex-col gap-[0.625rem] w-full max-w-[40rem] bg-white rounded-[0.5rem] py-[1.5rem] px-[1.5rem]">
            <MdClose
              onClick={() => setIsModalOpen(false)}
              className="ml-auto cursor-pointer"
              size="1.5rem"
            />

            <div className="text-xl font-semibold mb-[1rem]">Create Schedule</div>

            {errorMessage && (
              <div className="border border-red-500 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                {errorMessage}
              </div>
            )}

            <Formik
              initialValues={{
                course_id: '',
                venue: '',
                schedule: [{ day: '', start_time: '', end_time: '' }] as DaySchedule[],
              }}
              validationSchema={validationSchema}
              onSubmit={(values, { setSubmitting, resetForm }) => {
                const formData: ScheduleCreateRequest = {
                  ...values,
                  lecturer_id: profile?.id || '',
                  semester: lecturerCourses?.find((course) => course.course_id === values.course_id)?.semester || '',
                  year: lecturerCourses?.find((course) => course.course_id === values.course_id)?.year || new Date().getFullYear(),
                };

                createScheduleMutation.mutate(formData, {
                  onSettled: () => setSubmitting(false),
                  onSuccess: () => resetForm(),
                });
              }}
            >
              {({ isSubmitting, values, setFieldValue }) => (
                <Form className="flex flex-col gap-[1rem]">
                  <FormikAppAutocompleteInputWithId
                    name="course_id"
                    label="Course"
                    placeholder="Search for a course"
                    options={lecturerCourses?.map((course) => ({
                      id: course.course_id || '',
                      label: `${course.course_title}`
                    })) || []}
                    onSelect={(item) => setFieldValue('course_id', item.id)}
                  />
                  <FormikAppTextInput name="venue" label="Venue" placeholder="EW - S2" type="text" />

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-semibold">Schedule Times</h4>
                      <AppButton
                        onClick={() => {
                          const newSchedule = [...values.schedule, { day: '', start_time: '', end_time: '' }];
                          setFieldValue('schedule', newSchedule);
                        }}
                        alt
                        widthClass="text-xs"
                        text="Add Time Slot"
                      />
                    </div>

                    <FieldArray name="schedule">
                      {({ remove }) => (
                        <div className="space-y-4">
                          {values.schedule.map((_, index) => (
                            <div key={index} className="flex gap-4 items-end">
                              <div className="flex-1">
                                <FormikAppSelectInput
                                  name={`schedule.${index}.day`}
                                  label="Day"
                                  options={dayOptions}
                                />
                              </div>
                              <div className="flex-1">
                                <FormikAppTextInput
                                  name={`schedule.${index}.start_time`}
                                  label="Start Time"
                                  placeholder="09:00"
                                  type="time"
                                />
                              </div>
                              <div className="flex-1">
                                <FormikAppTextInput
                                  name={`schedule.${index}.end_time`}
                                  label="End Time"
                                  placeholder="11:00"
                                  type="time"
                                />
                              </div>
                              {values.schedule.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => remove(index)}
                                  className="text-red-600 hover:text-red-800 p-2"
                                >
                                  <MdClose size="1.2rem" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </FieldArray>
                  </div>

                  <FormikAppSubmit
                    text="Create Schedule"
                    widthClass="w-full mt-[3rem]"
                    disabled={isSubmitting || createScheduleMutation.isPending}
                  />
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </Modal>

      <div className="mt-6">
        <div className="text-left">
          <h3 className="text-lg font-semibold text-headertext">Schedules</h3>
          <p className="text-subtext text-sm mt-1">Create and manage class schedules for your courses</p>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded">
        {/* Tabs */}
        <div className="flex justify-between items-center border-b border-gray-200 p-4">
          <div>
            <button
              onClick={() => setActiveTab('my-schedules')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'my-schedules'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              My Schedule ({my_schedules?.length || 0})
            </button>
            {isAdmin && (
              <button
                onClick={() => setActiveTab('all-schedules')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'all-schedules'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
              >
                All Schedules ({all_schedules?.length || 0})
              </button>
            )}
          </div>

          {my_schedules?.length !== 0 && <AppButton
            onClick={() => setIsModalOpen(true)}
            text="Create Schedule"
            alt
            widthClass="text-xs font-medium"
          />}
        </div>

        <div className="p-4">
          {(() => {
            // Determine which schedules to show and loading state
            const schedules = activeTab === 'my-schedules' ? my_schedules : all_schedules;
            const isLoading = activeTab === 'my-schedules' ? my_schedulesLoading : all_schedulesLoading;

            if (isLoading) {
              return <div className="text-center py-8 text-sm">Loading schedules...</div>;
            }

            if (schedules && schedules.length > 0) {
              return (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {schedules.map((schedule) => (
                    <div key={schedule._id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <MdCalendarToday className="text-primary" size="1.2rem" />
                          <h4 className="font-semibold text-lg">{schedule.course_title || schedule.course_id}</h4>
                        </div>
                        <button
                          onClick={() => handleDeleteSchedule(schedule._id, schedule.course_title || schedule.course_id)}
                          className="text-red-600 hover:text-red-800 p-1 rounded"
                          title="Delete schedule"
                          disabled={deleteScheduleMutation.isPending}
                        >
                          <BiTrash size="1.2rem" />
                        </button>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <MdLocationOn className="text-gray-500" size="1rem" />
                          <span>{schedule.venue}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <MdAccessTime className="text-gray-500" size="1rem" />
                          <span>{schedule.semester} Semester {schedule.year}</span>
                        </div>

                        <div className="mt-3">
                          <div className="text-xs font-semibold text-gray-600 mb-2">Schedule:</div>
                          {schedule.schedule.map((slot: any, index: any) => (
                            <div key={index} className="flex justify-between items-center py-1 px-2 bg-gray-50 rounded text-xs mb-1">
                              <span className="font-medium">{slot.day}</span>
                              <span>{slot.start_time} - {slot.end_time}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            }

            return (
              <div className="text-center py-12">
                <MdCalendarToday className="mx-auto text-gray-400 mb-4" size="3rem" />
                <p className="text-gray-600 text-sm mb-4">
                  {activeTab === 'my-schedules'
                    ? 'No schedules found. Create your first class schedule to get started.'
                    : 'No schedules found in the system.'
                  }
                </p>
                <AppButton
                  onClick={() => setIsModalOpen(true)}
                  text="Create Schedule"
                  alt
                  widthClass="text-xs font-medium"
                />
              </div>
            );
          })()}
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={() => setConfirmationModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmationModal.onConfirm}
        title={confirmationModal.title}
        message={confirmationModal.message}
        type={confirmationModal.type}
        confirmText="Delete Schedule"
        isLoading={deleteScheduleMutation.isPending}
      />
    </div>
  );
};

export default Schedule;
