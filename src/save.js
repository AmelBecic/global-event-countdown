import { useBlockProps } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const { 
        eventTitle, eventDate, displayStatus, countdownTime, 
        showForm, maxAttendees, showPhone, showTerms, 
        emailSubject, emailMessage, includeQrCode,
        eventStartedMessage, requirePhone, successMessage
    } = attributes;
    
    const blockProps = useBlockProps.save();
    const statusClass = `is-status-${displayStatus}`;

    return (
        <div 
            { ...blockProps } 
            className={`${blockProps.className} ${statusClass}`}
            data-max-attendees={maxAttendees}
            data-email-subject={emailSubject}
            data-email-message={emailMessage}
            data-include-qr-code={includeQrCode}
            data-event-started-message={eventStartedMessage}
        >
             <div className="countdown-wrapper">
                <h2 className="event-title">{eventTitle}</h2>
                <div className="timer-display" data-date={eventDate}>{countdownTime}</div>
                 {displayStatus === 'complete' && <div className="event-complete-badge">{eventStartedMessage}</div>}
            </div>

            {showForm && (
                <div className="block-form-section">
                    <div className="signup-form-wrapper">
                         <h3>Join the Waitlist</h3>
                         
                         {/* NEW: Spots Left Message (Hidden by default) */}
                         <div className="spots-left-message" style={{display: 'none'}}>
                            {/* JS will inject text here, e.g. "🔥 Only 5 spots left!" */}
                         </div>

                         <form className="wp-block-global-event-countdown-form">
                            <div className="form-group">
                                <input type="text" name="name" placeholder="Your Name" required />
                            </div>
                            <div className="form-group">
                                <input type="email" name="email" placeholder="Your Email" required />
                            </div>
                            
                            {showPhone && (
                                <div className="form-group">
                                    <input 
                                        type="tel" 
                                        name="phone" 
                                        placeholder={requirePhone ? "Phone Number (Required)" : "Phone Number (Optional)"} 
                                        required={requirePhone}
                                    />
                                </div>
                            )}

                            {showTerms && (
                                <div className="form-group checkbox-group">
                                    <input type="checkbox" name="terms" id="terms-check" required />
                                    <label htmlFor="terms-check">I agree to the Terms and Conditions</label>
                                </div>
                            )}

                            <input type="text" name="confirm_human" style={{display:'none'}} tabIndex="-1" autoComplete="off" />
                            <button type="submit" className="submit-btn">Notify Me</button>
                         </form>
                         
                         <div className="signup-form-success" style={{display: 'none'}}>
                            <h4>{successMessage}</h4>
                         </div>
                         
                         <div className="form-error-message" style={{display: 'none', color: '#dc3232', marginTop: '10px'}}></div>
                    </div>

                    <div className="sold-out-message" style={{display: 'none'}}>
                        <h3>🚫 SOLD OUT</h3>
                        <p>Sorry, all spots for this event have been taken.</p>
                    </div>
                    <div className="welcome-back-message" style={{display: 'none'}}>
                        <h3>👋 Welcome Back!</h3>
                        <p>You have already joined the waitlist for this event.</p>
                    </div>
                </div>
            )}
        </div>
    );
}