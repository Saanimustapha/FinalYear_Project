import React, { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { MdSettings, MdPerson, MdLock, MdSave } from 'react-icons/md'
import FormikAppTextInput from '../components/formik/FormikAppTextInput'
import FormikAppSubmit from '../components/formik/FormikAppSubmit'
import { useNotification } from '../contexts/NotificationProvider'
import { authService } from '../api/services'
import { useAuthStore } from '../store/useAuthStore'
import { RegisterRequest, ChangePasswordRequest } from '../api/types'

const profileValidationSchema = Yup.object({
  staff_id: Yup.string().required('Staff ID is required'),
  first_name: Yup.string().required('First name is required'),
  last_name: Yup.string().required('Last name is required'),
  department: Yup.string().required('Department is required'),
  email: Yup.string().email('Invalid email address').required('Email is required'),
  university: Yup.string().required('University is required'),
})

const passwordValidationSchema = Yup.object({
  current_password: Yup.string().required('Current password is required'),
  new_password: Yup.string().min(6, 'Password must be at least 6 characters').required('New password is required'),
  confirm_password: Yup.string()
    .oneOf([Yup.ref('new_password')], 'Passwords must match')
    .required('Please confirm your password'),
})

const AccountSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile')
  const [errorMessage, setErrorMessage] = useState('')

  const { showNotification } = useNotification()
  const { profile, setProfile } = useAuthStore()
  const queryClient = useQueryClient()

  // Fetch current profile data
  const { data: profileData, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: authService.getProfile,
    enabled: !!profile,
  })

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: RegisterRequest) => {
      setErrorMessage('')
      return authService.updateProfile(data)
    },
    onSuccess: (updatedProfile) => {
      setProfile(updatedProfile)
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      showNotification({ renderObj: { midSection: 'Profile updated successfully' }, type: 'success' })
    },
    onError: (error: any) => {
      console.error('Profile update failed:', error)
      const e = error?.response?.data?.detail || error?.message || 'Failed to update profile'
      showNotification({ renderObj: { midSection: e }, type: 'failure' })
      setErrorMessage(e)
    },
  })

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: async (data: ChangePasswordRequest) => {
      setErrorMessage('')
      return authService.changePassword(data)
    },
    onSuccess: () => {
      showNotification({ renderObj: { midSection: 'Password changed successfully' }, type: 'success' })
    },
    onError: (error: any) => {
      console.error('Password change failed:', error)
      const e = error?.response?.data?.detail || error?.message || 'Failed to change password'
      showNotification({ renderObj: { midSection: e }, type: 'failure' })
      setErrorMessage(e)
    },
  })

  if (isLoading) {
    return (
      <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
        <div className="mt-6 text-center py-8 text-sm">Loading account settings...</div>
      </div>
    )
  }

  return (
    <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
      <div className="mt-6">
        <div className="text-left">
          <h3 className="text-lg font-semibold text-headertext">Account Settings</h3>
          <p className="text-subtext text-sm mt-1">Update your profile information and security settings</p>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="w-full max-w-4xl">
          {/* Tab Navigation */}
          <div className="bg-white rounded-t-lg shadow-sm">
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-1 py-3 px-4 text-sm font-medium flex items-center justify-center gap-2 ${
                  activeTab === 'profile'
                    ? 'border-b-2 border-primary text-primary bg-primary/5'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <MdPerson size="1.2rem" />
                Profile Information
              </button>
              <button
                onClick={() => setActiveTab('password')}
                className={`flex-1 py-3 px-4 text-sm font-medium flex items-center justify-center gap-2 ${
                  activeTab === 'password'
                    ? 'border-b-2 border-primary text-primary bg-primary/5'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <MdLock size="1.2rem" />
                Change Password
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="bg-white rounded-b-lg shadow-sm p-6">
            {errorMessage && (
              <div className="border border-red-500 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                {errorMessage}
              </div>
            )}

            {/* Profile Information Tab */}
            {activeTab === 'profile' && profileData && (
              <Formik
                initialValues={{
                  staff_id: profileData.staff_id,
                  first_name: profileData.first_name,
                  last_name: profileData.last_name,
                  department: profileData.department,
                  email: profileData.email,
                  university: profileData.university,
                  password: '', // This field is not used for profile updates
                }}
                validationSchema={profileValidationSchema}
                onSubmit={(values, { setSubmitting }) => {
                  const { password, ...profileData } = values;
                  updateProfileMutation.mutate(
                    { ...profileData, password: 'dummy' }, // Backend expects password field
                    {
                      onSettled: () => setSubmitting(false),
                    }
                  );
                }}
              >
                {({ isSubmitting }) => (
                  <Form>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormikAppTextInput
                        name="staff_id"
                        label="Staff ID"
                        placeholder="00000000"
                        type="text"
                      />
                      <FormikAppTextInput
                        name="first_name"
                        label="First Name"
                        placeholder="John"
                        type="text"
                      />
                      <FormikAppTextInput
                        name="last_name"
                        label="Last Name"
                        placeholder="Doe"
                        type="text"
                      />
                      <FormikAppTextInput
                        name="department"
                        label="Department"
                        placeholder="Computer Science"
                        type="text"
                      />
                      <FormikAppTextInput
                        name="email"
                        label="Email"
                        placeholder="johndoe@example.com"
                        type="email"
                      />
                      <FormikAppTextInput
                        name="university"
                        label="University"
                        placeholder="University of Ghana"
                        type="text"
                      />
                    </div>

                    <div className="mt-6 flex justify-end">
                      <FormikAppSubmit
                        text="Update Profile"
                        widthClass="px-6"
                        disabled={isSubmitting || updateProfileMutation.isPending}
                      />
                    </div>
                  </Form>
                )}
              </Formik>
            )}

            {/* Change Password Tab */}
            {activeTab === 'password' && (
              <Formik
                initialValues={{
                  current_password: '',
                  new_password: '',
                  confirm_password: '',
                }}
                validationSchema={passwordValidationSchema}
                onSubmit={(values, { setSubmitting, resetForm }) => {
                  const { confirm_password, ...passwordData } = values;
                  changePasswordMutation.mutate(passwordData, {
                    onSettled: () => setSubmitting(false),
                    onSuccess: () => resetForm(),
                  });
                }}
              >
                {({ isSubmitting }) => (
                  <Form>
                    <div className="max-w-md space-y-6">
                      <FormikAppTextInput
                        name="current_password"
                        label="Current Password"
                        placeholder="Enter your current password"
                        type="password"
                      />
                      <FormikAppTextInput
                        name="new_password"
                        label="New Password"
                        placeholder="Enter your new password"
                        type="password"
                      />
                      <FormikAppTextInput
                        name="confirm_password"
                        label="Confirm New Password"
                        placeholder="Confirm your new password"
                        type="password"
                      />
                    </div>

                    <div className="mt-6 flex justify-end">
                      <FormikAppSubmit
                        text="Change Password"
                        widthClass="px-6"
                        disabled={isSubmitting || changePasswordMutation.isPending}
                      />
                    </div>
                  </Form>
                )}
              </Formik>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountSettings
