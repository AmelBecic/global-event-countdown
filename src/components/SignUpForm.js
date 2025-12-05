import { useState, useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

export default function SignupForm({ showPhone, showTerms }) {
    
    
    return (
        <div className="signup-form-wrapper">
            <h3>{__('Join the Waitlist', 'global-event-countdown')}</h3>
            <form onSubmit={(e) => e.preventDefault()}>
                <div className="form-group">
                    <input type="text" placeholder={__('Your Name', 'global-event-countdown')} disabled />
                </div>
                <div className="form-group">
                    <input type="email" placeholder={__('Your Email', 'global-event-countdown')} disabled />
                </div>
                
                {showPhone && (
                    <div className="form-group">
                        <input type="tel" placeholder={__('Phone Number', 'global-event-countdown')} disabled />
                    </div>
                )}

                {showTerms && (
                    <div className="form-group checkbox-group" style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                        <input type="checkbox" id="terms-preview" disabled />
                        <label htmlFor="terms-preview" style={{fontSize: '12px'}}>
                            {__('I agree to the Terms and Conditions', 'global-event-countdown')}
                        </label>
                    </div>
                )}

                <button type="submit" className="submit-btn" disabled>
                    {__('Notify Me', 'global-event-countdown')}
                </button>
            </form>
        </div>
    );
}