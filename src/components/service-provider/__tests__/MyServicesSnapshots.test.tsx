/**
 * @vitest-environment jsdom  
 */
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import SPServiceListWidget from '../widgets/SPServiceListWidget';
import SPAddServiceModal from '../widgets/SPAddServiceModal';
import SPMyServicesPage from '../widgets/SPMyServicesPage';

// Mock the logUX function
vi.mock('@/utils/spLayoutHelpers', () => ({
  logUX: vi.fn()
}));

describe('Service Provider My Services Widget Snapshots', () => {
  it('should match snapshot for SPServiceListWidget', () => {
    const { container } = render(<SPServiceListWidget />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should match snapshot for SPAddServiceModal when closed', () => {
    const mockOnClose = vi.fn();
    const { container } = render(
      <SPAddServiceModal isOpen={false} onClose={mockOnClose} />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should match snapshot for SPMyServicesPage', () => {
    const { container } = render(<SPMyServicesPage />);
    expect(container.firstChild).toMatchSnapshot();
  });
});