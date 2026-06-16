/**
 * Performance monitoring utilities
 */

/**
 * Measure component render time
 * @param {string} componentName - Name of the component
 * @param {Function} callback - Function to measure
 */
export function measureRender(componentName, callback) {
  if (process.env.NODE_ENV === 'development') {
    const start = performance.now();
    const result = callback();
    const end = performance.now();
    console.log(`${componentName} render time: ${(end - start).toFixed(2)}ms`);
    return result;
  }
  return callback();
}

/**
 * Log performance metrics
 */
export function logPerformanceMetrics() {
  if (process.env.NODE_ENV === 'development' && window.performance) {
    const perfData = window.performance.timing;
    const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
    const connectTime = perfData.responseEnd - perfData.requestStart;
    const renderTime = perfData.domComplete - perfData.domLoading;

    console.group('Performance Metrics');
    console.log(`Page Load Time: ${pageLoadTime}ms`);
    console.log(`Connect Time: ${connectTime}ms`);
    console.log(`Render Time: ${renderTime}ms`);
    console.groupEnd();
  }
}

/**
 * Monitor API call performance
 * @param {string} apiName - Name of the API
 * @param {Function} apiCall - API function to monitor
 */
export async function monitorAPI(apiName, apiCall) {
  const start = performance.now();
  try {
    const result = await apiCall();
    const end = performance.now();
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`API ${apiName}: ${(end - start).toFixed(2)}ms`);
    }
    
    return result;
  } catch (error) {
    const end = performance.now();
    console.error(`API ${apiName} failed after ${(end - start).toFixed(2)}ms:`, error);
    throw error;
  }
}

/**
 * Check if browser supports performance API
 */
export function supportsPerformanceAPI() {
  return 'performance' in window && 'timing' in window.performance;
}

/**
 * Get Web Vitals metrics
 */
export function getWebVitals() {
  if (!supportsPerformanceAPI()) return null;

  const perfData = window.performance.timing;
  const navigation = window.performance.getEntriesByType('navigation')[0];

  return {
    // First Contentful Paint
    fcp: navigation?.domContentLoadedEventEnd - navigation?.fetchStart || 0,
    // Time to Interactive
    tti: perfData.domInteractive - perfData.navigationStart,
    // Total Page Load
    loadTime: perfData.loadEventEnd - perfData.navigationStart,
    // DNS Lookup
    dnsTime: perfData.domainLookupEnd - perfData.domainLookupStart,
    // TCP Connection
    tcpTime: perfData.connectEnd - perfData.connectStart,
    // Server Response
    responseTime: perfData.responseEnd - perfData.requestStart,
    // DOM Processing
    domProcessing: perfData.domComplete - perfData.domLoading
  };
}

/**
 * Log Web Vitals to console
 */
export function logWebVitals() {
  if (process.env.NODE_ENV === 'development') {
    window.addEventListener('load', () => {
      setTimeout(() => {
        const vitals = getWebVitals();
        if (vitals) {
          console.group('Web Vitals');
          console.table(vitals);
          console.groupEnd();
        }
      }, 0);
    });
  }
}

/**
 * Memory usage monitoring
 */
export function logMemoryUsage() {
  if (process.env.NODE_ENV === 'development' && performance.memory) {
    const memory = performance.memory;
    console.group('Memory Usage');
    console.log(`Used: ${(memory.usedJSHeapSize / 1048576).toFixed(2)} MB`);
    console.log(`Total: ${(memory.totalJSHeapSize / 1048576).toFixed(2)} MB`);
    console.log(`Limit: ${(memory.jsHeapSizeLimit / 1048576).toFixed(2)} MB`);
    console.groupEnd();
  }
}
