import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { MdPerson, MdEmail, MdBadge, MdSchool, MdWork } from 'react-icons/md';
import { authService } from '../api/services';
import { User } from '../api/types';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { profile } = useAuthStore();

  const { data: profileData, isLoading: profileLoading, error: profileFetchError } = useQuery({
    queryKey: ["profile"],
    queryFn: authService.getProfile,
    enabled: !!profile,
  });

  return (
    <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
      <div className="mt-6">
        <div className="text-left">
          <h3 className="text-lg font-semibold text-headertext">User Profile</h3>
          <p className="text-subtext text-sm mt-1">View and manage your account information</p>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-[0.5rem] py-[1.5rem] px-[1.5rem] shadow-sm">
            {profileFetchError ? (
              <div className="border border-red-500 bg-red-100 text-red-500 text-center px-4 py-2 rounded text-sm font-medium">
                Error loading profile: {profileFetchError?.message}
              </div>
            ) : profileLoading ? (
              <div className="text-center py-8 text-sm">Loading profile...</div>
            ) : profileData ? (
              <div className="flex flex-col md:flex-row gap-6">
                {/* Profile Picture Section */}
                <div className="flex flex-col items-center">
                  <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    <MdPerson className="text-primary text-6xl" />
                  </div>
                  <button
                    className="bg-primary text-white py-2 px-4 rounded-[0.5rem] text-xs font-medium hover:bg-primary/80 transition-colors"
                    onClick={() => navigate('/u/account-settings')}
                  >
                    Edit Profile
                  </button>
                </div>

                {/* Profile Information */}
                <div className="flex-1">
                  <div className="mb-6">
                    <h4 className="text-2xl font-semibold text-headertext mb-2">
                      {profileData.first_name} {profileData.last_name}
                    </h4>
                    <div className="flex items-center gap-2 text-gray-600">
                      <MdEmail size="1rem" />
                      <span>{profileData.email}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <MdBadge className="text-primary" size="1.2rem" />
                      <div>
                        <div className="text-xs text-gray-500 font-medium">Staff ID</div>
                        <div className="text-sm font-semibold">{profileData.staff_id}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <MdWork className="text-primary" size="1.2rem" />
                      <div>
                        <div className="text-xs text-gray-500 font-medium">Department</div>
                        <div className="text-sm font-semibold">{profileData.department}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <MdSchool className="text-primary" size="1.2rem" />
                      <div>
                        <div className="text-xs text-gray-500 font-medium">University</div>
                        <div className="text-sm font-semibold">{profileData.university}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <MdPerson className="text-primary" size="1.2rem" />
                      <div>
                        <div className="text-xs text-gray-500 font-medium">Role</div>
                        <div className="text-sm font-semibold capitalize">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            profileData.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {profileData.role}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 text-sm">No profile data available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
