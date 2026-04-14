/**
 * @vitest-environment jsdom  
 */
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import SPStatsOverviewWidget from '../widgets/SPStatsOverviewWidget';
import SPTodaysBookingsWidget from '../widgets/SPTodaysBookingsWidget';
import SPRecentActivityWidget from '../widgets/SPRecentActivityWidget';
import SPQuickActionsWidget from '../widgets/SPQuickActionsWidget';
import SPPerformanceStatsWidget from '../widgets/SPPerformanceStatsWidget';
import SPFestivalAlertWidget from '../widgets/SPFestivalAlertWidget';
import SPTopServiceAreasWidget from '../widgets/SPTopServiceAreasWidget';

describe('Service Provider Widget Snapshots', () => {
  it('should match snapshot for SPStatsOverviewWidget', () => {
    const { container } = render(<SPStatsOverviewWidget />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should match snapshot for SPTodaysBookingsWidget', () => {
    const { container } = render(<SPTodaysBookingsWidget />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should match snapshot for SPRecentActivityWidget', () => {
    const { container } = render(<SPRecentActivityWidget />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should match snapshot for SPQuickActionsWidget', () => {
    const { container } = render(<SPQuickActionsWidget />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should match snapshot for SPPerformanceStatsWidget', () => {
    const { container } = render(<SPPerformanceStatsWidget />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should match snapshot for SPFestivalAlertWidget', () => {
    const { container } = render(<SPFestivalAlertWidget />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should match snapshot for SPTopServiceAreasWidget', () => {
    const { container } = render(<SPTopServiceAreasWidget />);
    expect(container.firstChild).toMatchSnapshot();
  });
});