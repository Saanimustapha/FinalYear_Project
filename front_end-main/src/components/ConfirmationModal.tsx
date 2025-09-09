import React from 'react';
import { MdClose, MdWarning, MdCheckCircle, MdError, MdInfo } from 'react-icons/md';
import Modal from './Modal';
import AppButton from './AppButton';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'danger' | 'success' | 'info';
  isLoading?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning',
  isLoading = false
}) => {
  const getIcon = () => {
    switch (type) {
      case 'danger':
        return <MdError className="text-red-500" size="3rem" />;
      case 'success':
        return <MdCheckCircle className="text-green-500" size="3rem" />;
      case 'info':
        return <MdInfo className="text-blue-500" size="3rem" />;
      default:
        return <MdWarning className="text-amber-500" size="3rem" />;
    }
  };

  const getConfirmButtonStyle = () => {
    switch (type) {
      case 'danger':
        return 'bg-red-600 hover:bg-red-700 text-white';
      case 'success':
        return 'bg-green-600 hover:bg-green-700 text-white';
      case 'info':
        return 'bg-blue-600 hover:bg-blue-700 text-white';
      default:
        return 'bg-amber-600 hover:bg-amber-700 text-white';
    }
  };

  return (
    <Modal isOpen={isOpen}>
      <div className="w-screen h-screen flex overflow-y-auto items-center justify-center bg-black/50 backdrop-blur py-[1rem]">
        <div className="flex flex-col gap-[1rem] w-full max-w-[28rem] bg-white rounded-[0.5rem] py-[1.5rem] px-[1.5rem] mx-4">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              {getIcon()}
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            </div>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
            >
              <MdClose size="1.5rem" />
            </button>
          </div>

          {/* Message */}
          <div className="text-gray-600 text-sm leading-relaxed pl-12">
            {message}
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end mt-4">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${getConfirmButtonStyle()}`}
            >
              {isLoading ? 'Processing...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;
