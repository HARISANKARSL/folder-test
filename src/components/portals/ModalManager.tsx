import React from 'react';
import { usePortalModal } from '@/portals/PortalProvider';
import { getModal } from '@/portals/registry';

const ModalManager: React.FC = () => {
  const { activeModal, closeModal } = usePortalModal();

  if (!activeModal) {
    return null;
  }

  const modalComponent = getModal(activeModal.id);
  if (!modalComponent) {
    console.warn(`Modal not found: ${activeModal.id}`);
    return null;
  }

  const Component = modalComponent.component;
  const props = {
    ...modalComponent.defaultProps,
    ...activeModal.props,
    isOpen: true,
    onClose: closeModal
  };

  return <Component {...props} />;
};

export default ModalManager;