import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { lecturerCourseService, classListService, courseService } from '../api/services';
import { useAuthStore } from '../store/useAuthStore';
import AppButton from '../components/AppButton';

const TestBackendConnectivity: React.FC = () => {
  const [testResults, setTestResults] = useState<Record<string, any>>({});
  const [selectedCourseCode, setSelectedCourseCode] = useState('');
  const { profile } = useAuthStore();

  // Test getting lecturer courses
  const { data: myCourses, isLoading: myCoursesLoading, refetch: refetchMyCourses } = useQuery({
    queryKey: ['test-my-courses'],
    queryFn: lecturerCourseService.getLecturerCourses,
    enabled: false, // Don't auto-fetch
  });

  // Test getting all course registrations
  const { data: allRegistrations, isLoading: allRegistrationsLoading, refetch: refetchAllRegistrations } = useQuery({
    queryKey: ['test-all-registrations'],
    queryFn: lecturerCourseService.getAllCourseRegistrations,
    enabled: false,
  });

  // Test getting active courses
  const { data: activeCourses, isLoading: activeCoursesLoading, refetch: refetchActiveCourses } = useQuery({
    queryKey: ['test-active-courses'],
    queryFn: courseService.getActiveCourses,
    enabled: false,
  });

  // Test getting class list
  const { data: classList, isLoading: classListLoading, refetch: refetchClassList } = useQuery({
    queryKey: ['test-class-list', selectedCourseCode],
    queryFn: () => classListService.getClassListByCourse(selectedCourseCode),
    enabled: false,
  });

  const testEndpoint = async (name: string, testFunction: () => Promise<any>) => {
    try {
      setTestResults(prev => ({ ...prev, [name]: { status: 'loading' } }));
      const result = await testFunction();
      setTestResults(prev => ({ 
        ...prev, 
        [name]: { 
          status: 'success', 
          data: result,
          timestamp: new Date().toLocaleTimeString()
        } 
      }));
    } catch (error: any) {
      setTestResults(prev => ({ 
        ...prev, 
        [name]: { 
          status: 'error', 
          error: error?.response?.data?.detail || error?.message || 'Unknown error',
          timestamp: new Date().toLocaleTimeString()
        } 
      }));
    }
  };

  const runAllTests = async () => {
    await testEndpoint('My Courses', () => refetchMyCourses().then(r => r.data));
    await testEndpoint('All Registrations', () => refetchAllRegistrations().then(r => r.data));
    await testEndpoint('Active Courses', () => refetchActiveCourses().then(r => r.data));
    if (selectedCourseCode) {
      await testEndpoint('Class List', () => refetchClassList().then(r => r.data));
    }
  };

  const renderTestResult = (name: string, result: any) => {
    if (!result) return null;

    const { status, data, error, timestamp } = result;
    
    return (
      <div key={name} className="border rounded p-4 mb-4">
        <div className="flex justify-between items-center mb-2">
          <h4 className="font-semibold">{name}</h4>
          <span className="text-xs text-gray-500">{timestamp}</span>
        </div>
        <div className={`p-2 rounded text-sm ${
          status === 'success' ? 'bg-green-100 text-green-800' :
          status === 'error' ? 'bg-red-100 text-red-800' :
          'bg-yellow-100 text-yellow-800'
        }`}>
          {status === 'loading' && 'Testing...'}
          {status === 'success' && (
            <div>
              <div className="font-medium">✅ Success</div>
              <div className="mt-2 text-xs">
                <strong>Data:</strong> {JSON.stringify(data, null, 2)}
              </div>
            </div>
          )}
          {status === 'error' && (
            <div>
              <div className="font-medium">❌ Error</div>
              <div className="mt-1">{error}</div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
      <div className="mt-6">
        <div className="text-left">
          <h3 className="text-xl font-semibold">Backend Connectivity Test</h3>
          <p className="text-sm text-gray-600 mt-1">
            Test the new backend endpoints to ensure they're working correctly
          </p>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded">
        <div className="border-b border-gray-200 p-4">
          <h5 className="font-semibold">Test Configuration</h5>
        </div>
        <div className="p-4">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Course Code (for class list test):
            </label>
            <input
              type="text"
              value={selectedCourseCode}
              onChange={(e) => setSelectedCourseCode(e.target.value.toUpperCase())}
              placeholder="e.g., CPEN200, GST101"
              className="border border-gray-300 rounded px-3 py-2 text-sm w-full max-w-xs"
            />
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <AppButton 
              onClick={runAllTests}
              text="Run All Tests"
              widthClass="text-sm"
            />
            <AppButton 
              onClick={() => testEndpoint('My Courses', () => refetchMyCourses().then(r => r.data))}
              alt
              text="Test My Courses"
              widthClass="text-sm"
            />
            <AppButton 
              onClick={() => testEndpoint('All Registrations', () => refetchAllRegistrations().then(r => r.data))}
              alt
              text="Test All Registrations"
              widthClass="text-sm"
            />
            <AppButton 
              onClick={() => testEndpoint('Active Courses', () => refetchActiveCourses().then(r => r.data))}
              alt
              text="Test Active Courses"
              widthClass="text-sm"
            />
            {selectedCourseCode && (
              <AppButton 
                onClick={() => testEndpoint('Class List', () => refetchClassList().then(r => r.data))}
                alt
                text={`Test Class List (${selectedCourseCode})`}
                widthClass="text-sm"
              />
            )}
          </div>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded">
        <div className="border-b border-gray-200 p-4">
          <h5 className="font-semibold">Test Results</h5>
        </div>
        <div className="p-4">
          {Object.keys(testResults).length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">
              No tests run yet. Click "Run All Tests" to start.
            </div>
          ) : (
            <div>
              {Object.entries(testResults).map(([name, result]) => 
                renderTestResult(name, result)
              )}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white shadow-sm rounded">
        <div className="border-b border-gray-200 p-4">
          <h5 className="font-semibold">User Info</h5>
        </div>
        <div className="p-4">
          <div className="text-sm">
            <div><strong>Name:</strong> {profile?.first_name} {profile?.last_name}</div>
            <div><strong>Email:</strong> {profile?.email}</div>
            <div><strong>Role:</strong> {profile?.role}</div>
            <div><strong>Department:</strong> {profile?.department}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestBackendConnectivity;
