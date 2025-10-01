import { Alert } from 'react-native';

// Simplified global error handler
export const initializeErrorHandling = () => {
    // Handle unhandled errors with simplified logging
    if (typeof ErrorUtils !== 'undefined') {
        ErrorUtils.setGlobalHandler((error, isFatal) => {
            console.error('Unhandled Error:', error.message || error);

            // Show user-friendly error alert
            Alert.alert(
                'Unexpected Error',
                isFatal 
                    ? 'A critical error occurred. Please restart the app.' 
                    : 'An unexpected error occurred. Please try again.'
            );
        });
    }

    // Handle unhandled promise rejections (simplified approach)
    const globalThis = global as any;
    if (globalThis?.HermesInternal?.enablePromiseRejectionTracker) {
        globalThis.HermesInternal.enablePromiseRejectionTracker({
            allRejections: true,
            onUnhandled: (id: any, rejection: any) => {
                console.error('Unhandled Promise Rejection:', rejection);
            },
            onHandled: (id: any) => {
                console.log('Promise rejection handled:', id);
            },
        });
    }
}; 