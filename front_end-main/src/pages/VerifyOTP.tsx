import React, { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import OuterNavBar from '../components/OuterNavBar'
import { decodeToken, setToken } from '../tokenStorage'
import { useAuthStore } from '../store/useAuthStore'
import { useNotification } from '../contexts/NotificationProvider'
import OTPInput from '../components/inputs/OTPInput'
import AppButton from '../components/AppButton'
import { BiEnvelope } from 'react-icons/bi'
import { authService } from '../api/services'
import { EmailVerificationRequest } from '../api/types'

const VerifyOTP: React.FC = () => {
  const [errorMessage, setErrorMessage] = useState('')
  const navigate = useNavigate()
  const { setUser, setProfile } = useAuthStore();
  const [OTP, setOTP] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [resendAttempts, setResendAttempts] = useState(0);
  const { showNotification } = useNotification()
  const { email } = useLocation().state || {};

  const OTPMaxLength = 6;

  const verify = useMutation({
    mutationFn: async (values: EmailVerificationRequest) => {
      return authService.verifyEmail(values);
    },
    onSuccess: async (response) => {
      console.log("Verification successful:", response);
      const token = response.access_token;
      if (token) {
        const decodedToken = decodeToken(token);
        console.log('Token:', token);
        console.log('Decoded token:', decodedToken);
        setToken(token);
        setUser(decodedToken);

        // Get user profile
        try {
          const profileData = await authService.getProfile();
          setProfile(profileData);
          console.log(profileData);
        } catch (error) {
          console.error('Failed to fetch profile:', error);
        }

        showNotification({ renderObj: { midSection: "Verification successful" }, type: "success" });
        // Navigate to the dashboard after successful verification
        navigate('/u/dashboard');
      }
    },
    onError: (error: any) => {
      console.error("Verification failed:", error);
      const e = error?.response?.data?.detail || error?.message || "Verification failed. Please try again.";
      showNotification({ renderObj: { midSection: e }, type: "failure" });
      setErrorMessage(e);
    },
  });

  const resend = useMutation({
    mutationFn: async () => {
      if (!email) {
        throw new Error("Email is required");
      }
      return authService.resendVerificationCode(email);
    },
    onSuccess: (response) => {
      console.log("Resend successful:", response);
      showNotification({ renderObj: { midSection: "Verification code resent" }, type: "success" });
      // Increase the resend attempts and set countdown to a longer duration (e.g. 30s per attempt)
      setResendAttempts((prev) => {
        const newAttempts = prev + 1;
        setCountdown(30 * newAttempts);
        return newAttempts;
      });
    },
    onError: (error: any) => {
      console.error("Resend failed:", error);
      const e = error?.response?.data?.detail || error?.message || "Resend failed. Please try again.";
      showNotification({ renderObj: { midSection: e }, type: "failure" });
      setErrorMessage(e);
    },
  });

  // Countdown effect: decrease countdown every second
  useEffect(() => {
    if (!email) {
      navigate("/register")
    }
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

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
              <h3 className="text-xl font-semibold"></h3>
            </div>

            {/* Card Body / Form */}
            <div className="p-6 flex flex-col items-center">
              {/* {errorMessage && (
                <div className="border border-red-500 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium mb-4">
                  {errorMessage}
                </div>
              )} */}

              <div className="flex gap-[0.35rem] items-center justify-center mt-[0.69rem]">
                <div className="text-[1.2rem] font-medium">
                  Check your email
                </div>
                <BiEnvelope className='text-gray-700' size={"1.8rem"} />
              </div>

              <div className="text-subtext text-center mb-[1.31rem]">
                Enter the code sent to{" "}
                <span className="font-semibold text-headertext">{email}</span>
              </div>

              <OTPInput value={OTP} onChange={(val) => { setOTP(val) }} numInputs={OTPMaxLength} />

              <div className="mt-[2.5rem] text-[0.875rem] font-medium gap-1 flex">
                <div className="text-placeholder">Didn't get code?</div>
                <div
                  onClick={() => {
                    if (countdown === 0 && !resend.isPending) {
                      resend.mutate();
                    }
                  }}
                  className={`cursor-pointer text-headertext ${countdown > 0 ? "opacity-50" : ""
                    }`}
                >
                  {resend.isPending
                    ? "Sending..."
                    : countdown > 0
                      ? `Resend in ${countdown}s`
                      : "Resend"}
                </div>
              </div>

              {errorMessage && (
                <div className="text-red-500 text-center font-semibold text-sm">
                  {errorMessage}
                </div>
              )}

              <AppButton disabled={verify.isPending} widthClass='mt-[1.13rem] w-full' text={verify.isPending ? "Verifying..." : "Confirm"} onClick={() => {
                if (OTP.length === OTPMaxLength && !verify.isPending) {
                  verify.mutate({ email, code: parseInt(OTP) })
                }
              }} />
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

export default VerifyOTP
