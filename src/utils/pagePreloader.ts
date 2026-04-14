// Utility to preload pages for better performance
export const preloadCommonPages = () => {
  // Preload major portal pages after login
  const preloadPromises = [
    import('../pages/ServiceProvider'),
    import('../pages/Explore'), // Secondary but commonly accessed
  ];

  // Don't wait for these, just start loading in background
  Promise.allSettled(preloadPromises);
};

// Preload specific pages based on user role
export const preloadRoleSpecificPages = (role: string) => {
  switch (role) {
    case 'user':
      Promise.allSettled([
        import('../pages/Vault'),
        import('../pages/CelebratesCulture'),
      ]);
      break;
    case 'heritage_guide':
      // Now uses config-driven dashboard - no specific pages to preload
      break;
    case 'service_provider':
      // Now uses config-driven dashboard - no specific pages to preload
      break;
  }
};