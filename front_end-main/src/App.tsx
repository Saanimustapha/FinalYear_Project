import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';

// Pages
import Login from './pages/Login';
import ActivityLog from './pages/ActivityLog';
import ScheduledExams from './pages/ScheduledExams';
import ScheduleExams from './pages/ScheduleExams';
import Schedule from './pages/Schedule';
import ExamAnalytics from './pages/ExamAnalytics';
import Profile from './pages/Profile';
import Register from './pages/Register';
import ClassRegistration from './pages/ClassRegistration';
import UserManagement from './pages/UserManagement';
import AccountSettings from './pages/AccountSettings';
import CourseRegistration from './pages/CourseRegistration';
import ClassListManagement from './pages/ClassListManagement';
import TestBackendConnectivity from './pages/TestBackendConnectivity';

// Helpers
import { getToken, getDecodedToken, deleteToken } from './tokenStorage';

// API Services
import { authService } from './api/services';

// Zustand Store
import { useAuthStore } from './store/useAuthStore';

// Protected Routes
import ProtectedRoute from './components/route/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import VerifyOTP from './pages/VerifyOTP';
import Courses from './pages/Courses';

function App() {
  const { setUser, setProfile, setInitialized, logout } = useAuthStore();

  // Check localStorage for a token on mount
  useEffect(() => {
    const initializeAuth = async () => {
      console.log('App: Initializing authentication...');
      const token = getToken();

      if (token) {
        console.log('App: Token found in localStorage');
        // If the token exists, decode it
        const decoded = getDecodedToken<any>();

        if (decoded) {
          console.log('App: Token decoded successfully:', decoded);
          // Check if token is expired
          const currentTime = Date.now() / 1000;
          if (decoded.exp && decoded.exp < currentTime) {
            console.log('App: Token expired during initialization, clearing auth');
            deleteToken();
            logout();
            return;
          }

          // Set it in the store so the app knows you're "logged in"
          setUser(decoded);
          console.log('App: User set in store');

          // Also fetch and set the profile
          try {
            console.log('App: Fetching user profile...');
            const profileData = await authService.getProfile();
            setProfile(profileData);
            console.log('App: Successfully initialized auth with profile:', profileData);
          } catch (error: any) {
            console.error('App: Failed to fetch profile during initialization:', error);
            // Check if it's a 403 error (unverified email)
            if (error?.response?.status === 403) {
              console.log('App: Email not verified, redirecting to verification');
              deleteToken();
              logout();
              setInitialized(true);
              window.location.href = '/verify';
              return;
            }
            // If profile fetch fails, the token is likely invalid
            console.log('App: Clearing invalid authentication state');
            deleteToken();
            logout();
          }
        } else {
          console.log('App: Invalid token found, clearing auth');
          deleteToken();
          logout();
        }
      } else {
        console.log('App: No token found in localStorage');
      }

      // Mark initialization as complete
      setInitialized(true);
      console.log('App: Authentication initialization complete');
    };

    initializeAuth();
  }, [setUser, setProfile, setInitialized, logout]);

  return (
    <Routes>
      {/* Public: Login */}
      <Route path="/" element={<Login />} />

      <Route path="/register" element={<Register />} />
        <Route path="/verify" element={<VerifyOTP />} />
      {/* Protected Route Parent with /u prefix */}
      <Route path="/u" element={<ProtectedRoute />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="courses" element={<Courses />} />
        <Route path="logs" element={<ActivityLog />} />
        <Route path="exams" element={<ScheduledExams />} />
        <Route path="schedule-exams" element={<ScheduleExams />} />
        <Route path="schedules" element={<Schedule />} />
        <Route path="exam-analytics" element={<ExamAnalytics />} />
        <Route path="profile" element={<Profile />} />
        <Route path="account-settings" element={<AccountSettings />} />
        <Route path="class-registration" element={<ClassRegistration />} />
        <Route path="user-management" element={<UserManagement />} />
        <Route path="course-registration" element={<CourseRegistration />} />
        <Route path="class-management" element={<ClassListManagement />} />
        <Route path="test-backend" element={<TestBackendConnectivity />} />
      </Route>
    </Routes>
  );
}

export default App;
