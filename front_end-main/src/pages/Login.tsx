import React, { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useNavigate } from 'react-router-dom'
import OuterNavBar from '../components/OuterNavBar'
import FormikAppTextInput from '../components/formik/FormikAppTextInput'
import FormikAppSubmit from '../components/formik/FormikAppSubmit'
import client from '../api/client'  // Your Axios/fetch client instance
import { decodeToken, setToken } from '../tokenStorage'
import { useAuthStore } from '../store/useAuthStore'
import { useNotification } from '../contexts/NotificationProvider'

const validationSchema = Yup.object({
  email: Yup.string().email().required('Email is required'),
  password: Yup.string().required('Password is required'),
})

const Login: React.FC = () => {
  const [errorMessage, setErrorMessage] = useState('')
  const navigate = useNavigate()
  const { setUser, setProfile } = useAuthStore();
  const { showNotification } = useNotification()

  const mutation = useMutation({
    mutationFn: async (values: { email: string; password: string }) => {
      // Make your API call here; adjust the endpoint/path as needed.
      setErrorMessage("")
      return client.post('/auth/login', values)
    },
    onSuccess: async (response) => {
      console.log('Login successful:', response.data)
      // Extract the token (e.g., from response headers or data)
      const token = response?.data?.access_token
      if (token) {
        const decodedToken = decodeToken(token)
        console.log('Token:', token)
        console.log('Decoded token:', decodedToken)
        setToken(token)
        setUser(decodedToken)

        const { data } = await client.get(`/auth/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setProfile(data)

        console.log(data)

        showNotification({ renderObj: { midSection: "Login successful" }, type: "success" })
        // Navigate to the dashboard/home after successful login
        navigate('/u/dashboard')
      }
    },
    onError: (error: any) => {
      console.error('Login failed:', error)
      const errorMessage = error?.response?.data?.detail || error?.response?.data?.message || 'Login failed. Please try again.'
      showNotification({ renderObj: { midSection: "Login failed" }, type: "failure" })
      setErrorMessage(errorMessage)
    },
  })

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Navbar */}
      <OuterNavBar />

      {/* Login Form Container */}
      <div className="container mx-auto my-10 px-4">
        <div className="max-w-md mx-auto">
          <div className="bg-white shadow-md rounded-[0.625rem]">
            {/* Card Header */}
            <div className="text-primary pt-5 text-center">
              <h3 className="text-xl font-semibold">EduGaze</h3>
            </div>

            {/* Card Body / Form */}
            <div className="p-6">
              {/* Display error message (if any) */}
              {errorMessage && (
                <div className="border border-red-500 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                  {errorMessage}
                </div>
              )}

              <Formik
                initialValues={{ email: '', password: '' }}
                validationSchema={validationSchema}
                onSubmit={(values, { setSubmitting }) => {
                  mutation.mutate(values, {
                    onSettled: () => setSubmitting(false),
                  })
                }}
              >
                {({ isSubmitting }) => (
                  <Form>
                    <div className="flex flex-col gap-[1rem]">
                      <FormikAppTextInput
                        name="email"
                        label="Email"
                        placeholder="someone@example.com"
                        type="text"
                      />

                      <FormikAppTextInput
                        name="password"
                        label="Password"
                        placeholder="**********"
                        type="password"
                      />
                    </div>

                    {/* Forgot password link */}
                    <div
                      onClick={() => navigate('/forgot-password')}
                      className="flex cursor-pointer hover:underline justify-end text-primary text-sm mt-[1.25rem]"
                    >
                      Forgot password?
                    </div>

                    {/* Submit Button */}
                    <FormikAppSubmit
                      text="Login"
                      widthClass="w-full mt-[0.75rem]"
                      disabled={isSubmitting || mutation.isPending}
                    />

                    {/* Registration Link */}
                    <div className="mt-4 text-sm text-center text-gray-600">
                      Don&apos;t have an account?{' '}
                      <span
                        onClick={() => navigate('/register')}
                        className="cursor-pointer text-primary hover:underline"
                      >
                        Register here
                      </span>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-primary-dark py-1 sticky bottom-0 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-white">
          <div className='flex max-lg:flex-col gap-[1rem] max-lg:gap-[0.5rem] justify-center'>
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

export default Login
