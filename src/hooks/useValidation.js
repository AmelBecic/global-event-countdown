import { useEffect } from '@wordpress/element';
import { useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/**
 * Custom hook to validate block attributes and lock post saving if validation fails.
 * * @param {string} dateAttribute The current value of the eventDate attribute.
 * @param {string} clientId The block's unique ID.
 */
export function useValidation(dateAttribute, clientId) {
    
    const { createErrorNotice, removeNotice } = useDispatch('core/notices');
    const { lockPostSaving, unlockPostSaving } = useDispatch('core/editor');
    
    const lockId = `event-date-required-${clientId}`;

    useEffect(() => {
        const isValid = dateAttribute && dateAttribute.length > 0;
        
        if (!isValid) {
            lockPostSaving(lockId);

            createErrorNotice(
                __('Event Date is required for the Countdown Block. Please set a date.', 'global-event-countdown'),
                {
                    id: lockId, 
                    isDismissible: false,
                    type: 'snackbar',
                }
            );
        } else {
            removeNotice(lockId);
            unlockPostSaving(lockId);
        }

        return () => {
            removeNotice(lockId);
            unlockPostSaving(lockId);
        };
    }, [dateAttribute, lockId, createErrorNotice, removeNotice, lockPostSaving, unlockPostSaving]);
}