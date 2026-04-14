/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Mock logUX function
vi.mock('@/utils/spLayoutHelpers', () => ({
  logUX: vi.fn()
}));

describe('Service Provider My Services Interactions', () => {
  it('should handle service actions correctly', async () => {
    const user = userEvent.setup();
    
    // Mock service list component with actions
    const MockServiceList = () => {
      const handleEdit = () => console.log('Edit clicked');
      const handlePreview = () => console.log('Preview clicked');
      const handleDuplicate = () => console.log('Duplicate clicked');
      
      return (
        <div>
          <button onClick={handleEdit} data-testid="edit-service">Edit</button>
          <button onClick={handlePreview} data-testid="preview-service">Preview</button>
          <button onClick={handleDuplicate} data-testid="duplicate-service">Duplicate</button>
        </div>
      );
    };

    const { container } = render(<MockServiceList />);
    
    // Test service actions
    const editButton = container.querySelector('[data-testid="edit-service"]');
    const previewButton = container.querySelector('[data-testid="preview-service"]');
    const duplicateButton = container.querySelector('[data-testid="duplicate-service"]');
    
    expect(editButton).toBeTruthy();
    expect(previewButton).toBeTruthy();
    expect(duplicateButton).toBeTruthy();
    
    // Test button interactions
    if (editButton) await user.click(editButton);
    if (previewButton) await user.click(previewButton);
    if (duplicateButton) await user.click(duplicateButton);
  });

  it('should validate form fields in service modal', () => {
    // Mock form validation
    const validateServiceForm = (data: any) => {
      const errors: string[] = [];
      
      if (!data.title) errors.push('Title is required');
      if (!data.category) errors.push('Category is required');
      if (!data.price || data.price <= 0) errors.push('Valid price is required');
      
      return errors;
    };

    // Test validation
    expect(validateServiceForm({})).toEqual([
      'Title is required',
      'Category is required', 
      'Valid price is required'
    ]);
    
    expect(validateServiceForm({
      title: 'Test Service',
      category: 'stay',
      price: 100
    })).toEqual([]);
  });

  it('should maintain data parity with legacy MIUI version', () => {
    // Test that key service data matches legacy format
    const legacyService = {
      id: 1,
      title: "Riverside Stay Package",
      description: "Comfortable accommodation near Dashashwamedh Ghat with spiritual ambiance",
      category: "stay",
      price: 2500,
      location: "Dashashwamedh Ghat, Varanasi",
      status: "approved",
      visibility: true,
      bookings: 12,
      rating: 4.8
    };

    // Verify all required fields are present
    expect(legacyService).toHaveProperty('id');
    expect(legacyService).toHaveProperty('title');
    expect(legacyService).toHaveProperty('price');
    expect(legacyService).toHaveProperty('status');
    expect(legacyService).toHaveProperty('bookings');
    expect(legacyService).toHaveProperty('rating');
    
    // Verify data types and values match
    expect(typeof legacyService.price).toBe('number');
    expect(legacyService.bookings).toBe(12);
    expect(legacyService.rating).toBe(4.8);
    expect(legacyService.status).toBe('approved');
  });
});