import React from 'react';
import EnhancedUploadArea from './EnhancedUploadArea';

interface UploadAreaProps {
  onFilesSelected?: (files: File[]) => void;  // Callback for modal-first upload flow
}

export const UploadArea: React.FC<UploadAreaProps> = ({ onFilesSelected }) => {
  return <EnhancedUploadArea onFilesSelected={onFilesSelected} />;
};

export default UploadArea;