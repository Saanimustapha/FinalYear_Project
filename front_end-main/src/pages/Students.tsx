import React, { useState, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { MdClose, MdPeople } from 'react-icons/md';
import FormikAppTextInput from '../components/formik/FormikAppTextInput';
import FormikAppSubmit from '../components/formik/FormikAppSubmit';
import FormikAppSelectInput from '../components/formik/FormikAppSelectInput';
import { useAuthStore } from '../store/useAuthStore';
import { useNotification } from '../contexts/NotificationProvider';
import AppButton from '../components/AppButton';
import Modal from '../components/Modal';
import Table from '../components/Table';
import { ImFileVideo, ImFileZip } from 'react-icons/im';
import { onboardingService } from '../api/services';



const validationSchema = Yup.object({
    name: Yup.string().required('Name is required'),
    student_id: Yup.string().required('Student ID is required'),
    level: Yup.number().required('Level is required'),
    video_file: Yup.mixed()
        .required('Video file is required')
        .test('file-type', 'Only video files are allowed', (value) => {
            const file = value as File;  // Type assertion
            return file && file.type.startsWith('video/');
        }),
});

const validationSchemaBulk = Yup.object({
    zip_file: Yup.mixed()
        .required('Zip file is required')
        .test('file-type', 'Only .zip files are allowed', (value) => {
            const file = value as File;  // Type assertion
            return file && file.type === 'application/zip';
        }),
});

const Students: React.FC = () => {
    const [errorMessage, setErrorMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [onboardingMode, setOnboardingMode] = useState("single");
    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [videoPreview, setVideoPreview] = useState<string | null>(null);
    const [video, setVideo] = useState<any>();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const zipFileInputRef = useRef<HTMLInputElement>(null);
    const [zipFile, setZipFile] = useState<File | null>(null);
    const [zipFileName, setZipFileName] = useState<string | null>(null);
    const queryClient = useQueryClient()

    const { showNotification } = useNotification();
    const { profile } = useAuthStore();

    // Fetch onboarded students from the backend
    const { data: students, isLoading, error } = useQuery({
        queryKey: ["students"],
        queryFn: async () => {
            console.log('Fetching students from /onboarding/students...');
            try {
                const result = await onboardingService.getOnboardedStudents();
                console.log('Students API response:', result);
                return result;
            } catch (err) {
                console.error('Students API error:', err);
                throw err;
            }
        },
        enabled: !!profile,
    });

    console.log('Students page - profile:', profile);
    console.log('Students page - profile role:', profile?.role);
    console.log('Students page - is admin?', profile?.role === 'admin');
    console.log('Students page - is lecturer?', profile?.role === 'lecturer');
    console.log('Students page - students data:', students);
    console.log('Students page - isLoading:', isLoading);
    console.log('Students page - error:', error);

    const mutationSingle = useMutation({
        mutationFn: async (formData: FormData) => {
            setErrorMessage("");
            return onboardingService.uploadSingleStudent(formData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["students"] });
            showNotification({ renderObj: { midSection: "Student onboarded successfully" }, type: "success" });
            setIsModalOpen(false);
        },
        onError: (error: any) => {
            console.error('Onboarding failed:', error);
            const e = error?.response?.data?.detail || error?.message || 'Failed. Please try again.'
            showNotification({ renderObj: { midSection: e }, type: "failure" });
            setErrorMessage(e);
        },
    });

    const mutationBulk = useMutation({
        mutationFn: async (formData: FormData) => {
            setErrorMessage("");
            return onboardingService.uploadBulkStudents(formData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["students"] });
            showNotification({ renderObj: { midSection: "Students onboarded successfully" }, type: "success" });
            setIsModalOpen(false);
        },
        onError: (error: any) => {
            console.error('Bulk onboarding failed:', error);
            const e = error?.response?.data?.detail || error?.message || 'Failed. Please try again.'
            showNotification({ renderObj: { midSection: e }, type: "failure" });
            setErrorMessage(e);
        },
    });

    return (
        <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
            <Modal isOpen={isModalOpen}>
                <div className="w-screen h-screen flex overflow-y-auto items-start pt-[2rem] justify-center bg-black/50 backdrop-blur py-[1rem]">
                    <div className="flex flex-col gap-[0.625rem] w-full max-w-[40rem] bg-white rounded-[0.5rem] py-[1.5rem] px-[1.5rem]">
                        <MdClose onClick={() => { setIsModalOpen(false); setVideo(null); setVideoPreview(null); setZipFile(null); setZipFileName(null) }} className="ml-auto cursor-pointer" size={"1.5rem"} />

                        <div className='text-xl font-semibold mb-[1rem]'>Student Onboarding</div>

                        <div className='flex mb-[1rem]'>
                            <div className="bg-gray-200 text-[0.8rem] cursor-pointer flex rounded-[5px] overflow-hidden">
                                <div className={`flex absolute transform duration-300 ${onboardingMode == "bulk" ? "translate-x-14 rounded-r-[5px]" : "translate-x-0 rounded-l-[5px]"} w-14 h-7 bg-white border border-gray-300 items-center justify-center`} />
                                <div onClick={() => { setOnboardingMode("single") }} className="flex w-14 h-7 z-[5] items-center justify-center ">Single</div>
                                <div onClick={() => { setOnboardingMode("bulk") }} className="flex w-14 h-7 z-[5] items-center justify-center">Bulk</div>
                            </div>
                        </div>

                        {errorMessage && (
                            <div className="border border-red-500 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                                {errorMessage}
                            </div>
                        )}

                        {
                            onboardingMode == "single" ?
                                <Formik
                                    initialValues={{ name: '', student_id: '', level: '', video_file: null }}
                                    validationSchema={validationSchema}
                                    onSubmit={(values, { setSubmitting, resetForm }) => {
                                        const formData = new FormData();
                                        formData.append("name", values.name);
                                        formData.append("student_id", values.student_id);
                                        formData.append("level", values.level.toString());
                                        if (values.video_file) {
                                            formData.append("video_file", values.video_file);
                                        }

                                        mutationSingle.mutate(formData, {
                                            onSettled: () => setSubmitting(false),
                                            onSuccess: () => {
                                                setIsModalOpen(false);
                                                resetForm();
                                                setVideo(null);
                                                setVideoPreview(null);
                                            }
                                        });
                                    }}
                                >
                                    {({ isSubmitting, setFieldValue, errors }) => (
                                        <Form>
                                            <div className="flex flex-col gap-[1rem]">
                                                <FormikAppTextInput name="name" label="Name" placeholder="John Doe" type="text" />
                                                <FormikAppTextInput name="student_id" label="Student ID" placeholder="12345678" type="text" />
                                                <FormikAppSelectInput
                                                    name="level"
                                                    label="Level"
                                                    options={[
                                                        { value: "100", label: "100" },
                                                        { value: "200", label: "200" },
                                                        { value: "300", label: "300" },
                                                        { value: "400", label: "400" },
                                                    ]}
                                                />

                                                {/* Drag-and-Drop Video Upload */}
                                                <div className="flex flex-col gap-[0.5rem]">
                                                    <label className={`font-medium ${videoPreview ? "hidden" : ""} text-xs text-headertext`}>
                                                        Video
                                                        <span className="text-placeholder">
                                                        </span>
                                                    </label>
                                                    <div
                                                        className={`border-2 ${videoPreview ? "hidden" : ""} border-dashed ${errors?.video_file ? "border-red-500" : "border-gray-300"} rounded-lg p-4 text-center cursor-pointer bg-gray-50 hover:border-primary`}
                                                        onClick={() => fileInputRef.current?.click()}
                                                        onDragOver={(e) => e.preventDefault()}
                                                        onDrop={(e) => {
                                                            e.preventDefault();
                                                            const file = e.dataTransfer.files?.[0];
                                                            if (file && file.type.startsWith('video/')) {
                                                                setFieldValue("video_file", file);
                                                                setVideo(file)
                                                                setVideoPreview(URL.createObjectURL(file));
                                                            }
                                                        }}
                                                    >
                                                        <ImFileVideo className='mx-auto text-gray-500 mb-2' size={"2rem"} />
                                                        <p className={`text-gray-600 hover:text-primary text-sm`}>{"Drag & drop a video file here, or click to browse"}</p>
                                                        <input
                                                            ref={fileInputRef}
                                                            id="video"
                                                            name="video_file"
                                                            type="file"
                                                            accept="video/*"
                                                            className="hidden"
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0];
                                                                if (file) {
                                                                    setFieldValue("video_file", file);
                                                                    setVideo(file);
                                                                    setVideoPreview(URL.createObjectURL(file));
                                                                }
                                                            }}
                                                        />
                                                    </div>

                                                    {/* Video Preview */}
                                                    {videoPreview && (
                                                        <div className="mt-3">
                                                            <div className='flex justify-between mb-[0.5rem]'>
                                                                <label className="font-medium text-xs text-headertext">
                                                                    Video
                                                                    <span className="text-placeholder">
                                                                    </span>
                                                                </label>
                                                                <div className="flex gap-[0.5rem] items-center">

                                                                    <div className="font-medium text-xs text-headertext truncate">{video.name}</div>
                                                                    <MdClose onClick={() => { setVideo(null); setVideoPreview(null); }} className='text-red-600 cursor-pointer' size={"1.2rem"} />
                                                                </div>
                                                            </div>
                                                            <video src={videoPreview} controls className="w-full rounded-md" />
                                                        </div>
                                                    )}
                                                    {errors.video_file && (
                                                        <div className="text-red-500 text-xs">{errors.video_file}</div>
                                                    )}
                                                </div>
                                            </div>

                                            <FormikAppSubmit
                                                text="Submit"
                                                widthClass="w-full mt-[3rem]"
                                                disabled={isSubmitting || mutationSingle.isPending}
                                            />
                                        </Form>
                                    )}
                                </Formik> :
                                <Formik
                                    initialValues={{ zip_file: null }}
                                    validationSchema={validationSchemaBulk}
                                    onSubmit={(values, { setSubmitting, resetForm }) => {
                                        const formData = new FormData();
                                        if (values.zip_file) {
                                            formData.append('zip_file', values.zip_file);
                                        }

                                        mutationBulk.mutate(formData, {
                                            onSettled: () => setSubmitting(false),
                                            onSuccess: () => {
                                                resetForm();
                                                setZipFile(null);
                                                setZipFileName(null);
                                            },
                                        });
                                    }}
                                >
                                    {({ isSubmitting, setFieldValue, errors }) => (
                                        <Form>
                                            {/* Drag-and-Drop Zip File Upload */}
                                            <div className="flex flex-col gap-[0.5rem]">
                                                {
                                                    !zipFileName &&
                                                    <>
                                                        <label className="font-medium text-xs text-headertext">
                                                            Zip File
                                                        </label>
                                                        <div
                                                            className={`border-2 border-dashed ${errors?.zip_file ? "border-red-500" : "border-gray-300"} rounded-lg p-4 text-center cursor-pointer bg-gray-50 hover:border-primary`}
                                                            onClick={() => fileInputRef.current?.click()}
                                                            onDragOver={(e) => e.preventDefault()}
                                                            onDrop={(e) => {
                                                                e.preventDefault();
                                                                const file = e.dataTransfer.files?.[0];
                                                                if (file && file.type === 'application/zip') {
                                                                    setFieldValue('zip_file', file);
                                                                    setZipFile(file);
                                                                    setZipFileName(file.name);
                                                                }
                                                            }}
                                                        >
                                                            <ImFileZip className='mx-auto text-gray-500 mb-2' size={"2rem"} />
                                                            <p className="text-gray-600 hover:text-primary text-sm">
                                                                {'Drag & drop a zip file here, or click to browse'}
                                                            </p>
                                                            <input
                                                                ref={fileInputRef}
                                                                id="zip_file"
                                                                name="zip_file"
                                                                type="file"
                                                                accept=".zip"
                                                                className="hidden"
                                                                onChange={(e) => {
                                                                    const file = e.target.files?.[0];
                                                                    if (file && file.type === 'application/zip') {
                                                                        setFieldValue('zip_file', file);
                                                                        setZipFile(file);
                                                                        setZipFileName(file.name);
                                                                    }
                                                                }}
                                                            />
                                                        </div></>
                                                }

                                                {/* Enhanced selected zip file display */}
                                                {zipFileName && (
                                                    <div className="mt-4">
                                                        <label className="font-medium text-xs text-headertext mb-2 block">
                                                            Zip File
                                                        </label>
                                                        <div className="bg-gradient-to-r from-primary/5 to-alt/5 border border-primary/20 rounded-lg p-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="bg-primary/10 rounded-lg p-2 flex-shrink-0">
                                                                    <ImFileZip className="text-primary text-lg" />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="font-semibold text-sm text-headertext truncate">
                                                                        {zipFileName}
                                                                    </div>
                                                                    <div className="text-xs text-subtext mt-1">
                                                                        ZIP Archive • Ready for upload
                                                                    </div>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setFieldValue('zip_file', null);
                                                                        setZipFile(null);
                                                                        setZipFileName(null);
                                                                    }}
                                                                    className="bg-white border border-outline rounded-lg p-2 hover:bg-gray-50 transition-colors duration-200 flex-shrink-0"
                                                                >
                                                                    <MdClose className="text-subtext hover:text-danger text-sm" />
                                                                </button>
                                                            </div>

                                                            {/* File info section */}
                                                            <div className="mt-3 pt-3 border-t border-primary/10">
                                                                <div className="flex items-center gap-4 text-xs text-subtext">
                                                                    <div className="flex items-center gap-1">
                                                                        <div className="w-2 h-2 bg-green rounded-full"></div>
                                                                        <span>Valid format</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-1">
                                                                        <div className="w-2 h-2 bg-alt rounded-full"></div>
                                                                        <span>Ready to process</span>
                                                                    </div>
                                                                </div>
                                                                <div className="mt-2 text-xs text-subtext">
                                                                    <span className="font-medium">Expected format:</span> {'{student_id}_{name}_{level}.mp4'} files inside ZIP
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Show error if there's a validation error */}
                                                {errors.zip_file && (
                                                    <div className="text-red-500 text-xs">{errors.zip_file}</div>
                                                )}
                                            </div>

                                            <FormikAppSubmit
                                                text="Submit"
                                                widthClass="w-full mt-[3rem]"
                                                disabled={isSubmitting || mutationBulk.isPending}
                                            />
                                        </Form>
                                    )}
                                </Formik>
                        }
                    </div>
                </div>
            </Modal>

            <div className="mt-6">
                <div className="text-left">
                    <h3 className="text-lg font-semibold text-headertext">Students</h3>
                    <p className="text-subtext text-sm mt-1">Manage student onboarding and view enrolled students</p>
                </div>
            </div>

            {isLoading ? (
                <div className="text-center py-8 bg-white shadow-sm rounded">
                    <div className="p-4 text-sm">Loading students...</div>
                </div>
            ) : students && students.length > 0 ? (
                <div className='bg-white p-4 shadow-sm rounded'>
                    <Table
                        columns={['name', 'student_id', 'level', '']}
                        columnNames={['Name', 'Student ID', 'Level', 'Status']}
                        rows={students.map((student: any) => ({
                            name: student.name,
                            student_id: student.studentId || student.student_id,
                            level: student.level,
                            status: student.status || 'active'
                        }))}
                        searchColumnName="name"
                        numPerPage={10}
                        besideSearchComponent={
                            <div className="ml-auto">
                                <AppButton
                                    onClick={() => setIsModalOpen(true)}
                                    alt
                                    widthClass='text-xs font-medium'
                                    text='Onboard Student'
                                />
                            </div>
                        }
                    />
                </div>
            ) : (
                <div className="bg-white shadow-sm rounded">
                    <div className="p-4">
                        <div className="text-center py-12">
                            <MdPeople className="mx-auto text-gray-400 mb-4" size="3rem" />
                            <p className="text-gray-600 text-sm mb-4">
                                No students found. Start by onboarding your first student.
                            </p>
                            <AppButton
                                onClick={() => setIsModalOpen(true)}
                                alt
                                widthClass='text-xs font-medium'
                                text='Onboard Student'
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Students;
