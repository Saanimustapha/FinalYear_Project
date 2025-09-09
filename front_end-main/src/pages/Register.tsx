import React, { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useNavigate } from 'react-router-dom'
import OuterNavBar from '../components/OuterNavBar'
import FormikAppTextInput from '../components/formik/FormikAppTextInput'
import FormikAppSubmit from '../components/formik/FormikAppSubmit'
import { useNotification } from '../contexts/NotificationProvider'
import { authService } from '../api/services'
import { RegisterRequest } from '../api/types'

const validationSchema = Yup.object({
  staff_id: Yup.string().required('Staff ID is required'),
  first_name: Yup.string().required('First name is required'),
  last_name: Yup.string().required('Last name is required'),
  department: Yup.string().required('Department is required'),
  email: Yup.string().email('Invalid email address').required('Email is required'),
  university: Yup.string().required('University is required'),
  password: Yup.string().min(6).required('Password is required'),
})

const Register: React.FC = () => {
  const [message, setMessage] = useState<string>('')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null)
  const navigate = useNavigate()
  const { showNotification } = useNotification()

  const mutation = useMutation({
    mutationFn: async (values: RegisterRequest) => {
      return authService.register(values)
    },
    onSuccess: (response, variables) => {
      setIsSuccess(true)
      setMessage(response.message || 'Registration successful!')
      setErrorMessage("")
      showNotification({ renderObj: { midSection: "Registration successful" }, type: "success" })

      // Redirect to verification page after a short delay
      setTimeout(() => {
        navigate('/verify', {
          state: { email: variables.email }
        })
      }, 2000)
    },
    onError: (error: any) => {
      setIsSuccess(false)
      setMessage("")
      showNotification({ renderObj: { midSection: "Registration failed" }, type: "failure" })
      setErrorMessage(error?.response?.data?.detail || 'Registration failed.')
    },
  })

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Optional Navbar */}
      <OuterNavBar />

      {/* Registration Form */}
      <div className="container mx-auto my-10 px-4 flex-grow">
        <div className="flex justify-center">
          <div className="w-full max-w-md">
            <div className="bg-white shadow rounded">
              <div className="text-primary pt-5 text-center">
                <h3 className="text-xl font-semibold">EduGaze</h3>
              </div>
              <div className="p-6">
                <Formik
                  initialValues={{
                    staff_id: '',
                    first_name: '',
                    last_name: '',
                    department: '',
                    email: '',
                    university: 'University of Ghana',
                    password: '',
                  }}
                  validationSchema={validationSchema}
                  onSubmit={(values, { setSubmitting }) => {
                    mutation.mutate(values, {
                      onSettled: () => setSubmitting(false),
                    })
                  }}
                >
                  {({ isSubmitting }) => (
                    <Form id="registrationForm">
                      {/* Staff ID */}
                      <div className="mb-4">
                        <FormikAppTextInput
                          name="staff_id"
                          label="Staff ID"
                          placeholder="00000000"
                          type="text"
                        />
                      </div>
                      {/* First Name */}
                      <div className="mb-4">
                        <FormikAppTextInput
                          name="first_name"
                          label="First Name"
                          placeholder="John"
                          type="text"
                        />
                      </div>
                      {/* Last Name */}
                      <div className="mb-4">
                        <FormikAppTextInput
                          name="last_name"
                          label="Last Name"
                          placeholder="Doe"
                          type="text"
                        />
                      </div>
                      {/* Department */}
                      <div className="mb-4">
                        <FormikAppTextInput
                          name="department"
                          label="Department"
                          placeholder="Computer Science"
                          type="text"
                        />
                      </div>
                      {/* Email */}
                      <div className="mb-4">
                        <FormikAppTextInput
                          name="email"
                          label="Email"
                          placeholder="johndoe@example.com"
                          type="email"
                        />
                      </div>
                      {/* University */}
                      <div className="mb-4">
                        <FormikAppTextInput
                          name="university"
                          label="University"
                          placeholder="University of Ghana"
                          type="text"
                        />
                      </div>
                      {/* Password */}
                      <div className="mb-4">
                        <FormikAppTextInput
                          name="password"
                          label="Password"
                          placeholder="**********"
                          type="password"
                        />
                      </div>

                      {/* Submit Button */}
                      <FormikAppSubmit
                        text="Register"
                        widthClass="w-full"
                        disabled={isSubmitting || mutation.isPending}
                      />

                      <div className="mt-4 text-sm text-center text-gray-600">
                        Already have an account?{' '}
                        <span
                          onClick={() => navigate('/')}
                          className="cursor-pointer text-primary hover:underline"
                        >
                          Log in
                        </span>
                      </div>
                    </Form>
                  )}
                </Formik>

                {/* Feedback Message */}
                {message && (
                  <div className="border border-teal-500 mt-4 bg-teal-100 text-teal-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                    {message}
                  </div>
                )}

                {errorMessage && (
                  <div className="border border-red-500 mt-4 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                    {errorMessage}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-primary-dark py-1 sticky bottom-0">
        <div className="container mx-auto px-4 text-center text-sm text-white">
          <div className="flex gap-[1rem] justify-center">
            <p>© {new Date().getFullYear()} EduGaze. All rights reserved.</p>
            <p>
              Authors: Nicole Kathleen Brown (ID: 10980830) &nbsp; | &nbsp;
              Saani Mustapha (ID: 10978425)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
