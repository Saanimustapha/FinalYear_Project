import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { MdPeople, MdAdminPanelSettings, MdPersonAdd, MdPersonRemove } from 'react-icons/md'
import { authService, adminService } from '../api/services'
import { useNotification } from '../contexts/NotificationProvider'
import { useAuthStore } from '../store/useAuthStore'
import { User } from '../api/types'
import Table from '../components/Table'
import ConfirmationModal from '../components/ConfirmationModal'
import { handleApiError } from '../utils/errorHandler'

const UserManagement: React.FC = () => {
  const { showNotification } = useNotification()
  const { profile } = useAuthStore()
  const queryClient = useQueryClient()

  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: 'warning' | 'danger' | 'success' | 'info';
    confirmText?: string;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => { },
  })

  // Fetch all users (admin only)
  const { data: users, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: authService.getAllUsers,
    enabled: !!profile && profile.role === 'admin',
  })

  // Promote user mutation
  const promoteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      return adminService.promoteUser(userId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      showNotification({ renderObj: { midSection: 'User promoted to admin successfully' }, type: 'success' })
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'promote user')
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' })
    },
  })

  // Demote user mutation
  const demoteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      return adminService.demoteUser(userId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      showNotification({ renderObj: { midSection: 'Admin demoted to lecturer successfully' }, type: 'success' })
    },
    onError: (error: any) => {
      const errorMessage = handleApiError(error, 'demote user')
      showNotification({ renderObj: { midSection: errorMessage }, type: 'failure' })
    },
  })

  // Transform users data for the Table component
  const transformedUsers = users?.map(user => ({
    name: `${user.first_name} ${user.last_name}`,
    staff_id: user.staff_id,
    email: user.email,
    department: user.department,
    role: user.role,
    actions: user, // Pass the full user object for actions
  })) || []

  const handlePromoteUser = (user: User) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Promote User',
      message: `Are you sure you want to promote ${user.first_name} ${user.last_name} to admin? This will give them full administrative privileges.`,
      onConfirm: () => {
        promoteUserMutation.mutate(user._id)
        setConfirmationModal(prev => ({ ...prev, isOpen: false }))
      },
      type: 'warning',
      confirmText: 'Promote to Admin'
    })
  }

  const handleDemoteUser = (user: User) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Demote User',
      message: `Are you sure you want to demote ${user.first_name} ${user.last_name} to lecturer? This will remove their administrative privileges.`,
      onConfirm: () => {
        demoteUserMutation.mutate(user._id)
        setConfirmationModal(prev => ({ ...prev, isOpen: false }))
      },
      type: 'warning',
      confirmText: 'Demote to Lecturer'
    })
  }

  // Check if current user is admin
  if (!profile || profile.role !== 'admin') {
    return (
      <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
        <div className="mt-6 text-center py-12">
          <MdAdminPanelSettings className="mx-auto text-gray-400 mb-4" size="3rem" />
          <p className="text-gray-600 text-lg">Access Denied</p>
          <p className="text-gray-500 text-sm">Only administrators can access user management.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 px-4 flex gap-[1.5rem] flex-col bg-gray-100">
      <div className="mt-6">
        <div className="text-left">
          <h3 className="text-lg font-semibold text-headertext">User Management</h3>
          <p className="text-subtext text-sm mt-1">Manage user roles and administrative privileges</p>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8 bg-white shadow-sm rounded">
          <div className="p-4 text-sm">Loading users...</div>
        </div>
      ) : error ? (
        <div className="text-center py-8 bg-white shadow-sm rounded">
          <div className="p-4 text-red-500 text-sm">Error loading users</div>
        </div>
      ) : transformedUsers.length > 0 ? (
        <div className='bg-white p-4 shadow-sm rounded'>
          <Table
            columns={['name', 'staff_id', 'email', 'department', 'role', 'actions']}
            columnNames={['Name', 'Staff ID', 'Email', 'Department', 'Role', 'Actions']}
            rows={transformedUsers.map(user => ({
              ...user,
              role: (
                <span className={`px-2 py-1 rounded-full text-xs ${user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                  {user.role}
                </span>
              ),
              actions: (
                <div className="flex gap-2">
                  {user.actions.role === 'lecturer' ? (
                    <button
                      onClick={() => handlePromoteUser(user.actions)}
                      disabled={promoteUserMutation.isPending}
                      className="flex items-center gap-1 text-green-600 hover:text-green-800 text-xs font-medium disabled:opacity-50"
                      title="Promote to admin"
                    >
                      <MdPersonAdd size="1rem" />
                      Promote
                    </button>
                  ) : user.actions.role === 'admin' && user.actions._id !== profile._id ? (
                    <button
                      onClick={() => handleDemoteUser(user.actions)}
                      disabled={demoteUserMutation.isPending}
                      className="flex items-center gap-1 text-orange-600 hover:text-orange-800 text-xs font-medium disabled:opacity-50"
                      title="Demote to lecturer"
                    >
                      <MdPersonRemove size="1rem" />
                      Demote
                    </button>
                  ) : (
                    <span className="text-gray-400 text-xs">Current User</span>
                  )}
                </div>
              )
            }))}
            searchColumnName="name"
            numPerPage={10}
            besideSearchComponent={
              <div className="ml-auto">
                <h5 className="font-semibold flex items-center gap-2 text-sm">
                  <MdPeople className="text-primary" />
                  All Users ({transformedUsers.length})
                </h5>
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
                No users found.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={() => setConfirmationModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmationModal.onConfirm}
        title={confirmationModal.title}
        message={confirmationModal.message}
        type={confirmationModal.type}
        confirmText={confirmationModal.confirmText || 'Confirm'}
        isLoading={promoteUserMutation.isPending || demoteUserMutation.isPending}
      />
    </div>
  )
}

export default UserManagement
