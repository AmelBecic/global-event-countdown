import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { useEffect, useState } from '@wordpress/element';
import { PanelBody, TextControl, TextareaControl, Spinner, ToggleControl, DateTimePicker, Button, __experimentalNumberControl as NumberControl } from '@wordpress/components'; 
import apiFetch from '@wordpress/api-fetch';
import { __ } from '@wordpress/i18n';
import { useValidation } from './hooks/useValidation';
import SignupForm from './components/SignupForm';

export default function Edit({ attributes, setAttributes, clientId }) {
    
    const { 
        eventTitle, eventDate, displayStatus, countdownTime, 
        showForm, maxAttendees, showPhone, showTerms,
        emailSubject, emailMessage, includeQrCode,
        eventStartedMessage, requirePhone, successMessage
    } = attributes;
    
    const blockProps = useBlockProps();
    useValidation(eventDate, clientId);
    
    // --- 1. MOCK SERVER STATUS ---
    const [mockEventData, setMockEventData] = useState(null);
    const [isFetchingMock, setIsFetchingMock] = useState(true);

    useEffect(() => {
        setIsFetchingMock(true);
        apiFetch({ path: '/event-countdown/v1/event-status' })
            .then((data) => setMockEventData(data))
            .catch((error) => {
                console.error('API Error:', error);
                setMockEventData({ title: 'Error', message: 'Could not fetch server status.' });
            })
            .finally(() => setIsFetchingMock(false));
    }, []);

    // --- 2. TIMER LOGIC ---
    useEffect(() => {
        if (!eventDate) { setAttributes({ countdownTime: 'N/A' }); return; }
        const timer = setInterval(() => {
            const now = new Date().getTime();
            const distance = new Date(eventDate).getTime() - now;
            if (distance < 0) {
                clearInterval(timer);
                setAttributes({ countdownTime: '00:00:00:00', displayStatus: 'complete' });
            } else {
                const d = Math.floor(distance / (1000 * 60 * 60 * 24));
                const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((distance % (1000 * 60)) / 1000);
                setAttributes({ countdownTime: `${d}d ${h}h ${m}m ${s}s`, displayStatus: 'pending' });
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [eventDate, setAttributes]);

    // --- 3. SUBSCRIBER LIST FETCHING ---
    const [subscribers, setSubscribers] = useState([]);
    const [loadingSubs, setLoadingSubs] = useState(false);

    const fetchSubscribers = () => {
        setLoadingSubs(true);
        apiFetch({ path: '/event-countdown/v1/subscribers' })
            .then( data => setSubscribers(data) )
            .catch( err => console.error(err) )
            .finally( () => setLoadingSubs(false) );
    };

    // --- 4. CSV DOWNLOAD ---
    const downloadCSV = () => {
        apiFetch({ path: '/event-countdown/v1/export-csv', method: 'GET', parse: false })
        .then( response => response.blob() )
        .then( blob => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = 'waitlist-subscribers.csv';
            document.body.appendChild(a); a.click();
            window.URL.revokeObjectURL(url); document.body.removeChild(a);
        })
        .catch(console.error);
    };

    const statusClass = `is-status-${displayStatus}`;
    
    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Event Settings', 'global-event-countdown')}>
                    <TextControl label={__('Event Title', 'global-event-countdown')} value={eventTitle} onChange={(val) => setAttributes({ eventTitle: val })} />
                    <p className="components-base-control__label">{__('Target Date & Time', 'global-event-countdown')}</p>
                    <DateTimePicker currentDate={eventDate} onChange={(newDate) => setAttributes({ eventDate: newDate })} is12Hour={true} />
                    <TextControl 
                        label={__('Event Started Message', 'global-event-countdown')} 
                        value={eventStartedMessage} 
                        onChange={(val) => setAttributes({ eventStartedMessage: val })} 
                        help="Text to show when the countdown reaches zero."
                    />
                </PanelBody>

                <PanelBody title={__('Waitlist Settings', 'global-event-countdown')} initialOpen={true}>
                    <ToggleControl label={__('Show Waitlist Form', 'global-event-countdown')} checked={showForm} onChange={() => setAttributes({ showForm: !showForm })} />
                    
                    {showForm && (
                        <>
                            <NumberControl 
                                label={__('Max Attendees (0 for unlimited)', 'global-event-countdown')} 
                                value={maxAttendees} 
                                onChange={(val) => setAttributes({ maxAttendees: parseInt(val) })} 
                                min={0} 
                            />
                            
                            <hr />
                            
                            <ToggleControl label={__('Collect Phone Number', 'global-event-countdown')} checked={showPhone} onChange={() => setAttributes({ showPhone: !showPhone })} />
                            {showPhone && (
                                <ToggleControl 
                                    label={__('Make Phone Required', 'global-event-countdown')} 
                                    checked={requirePhone} 
                                    onChange={() => setAttributes({ requirePhone: !requirePhone })} 
                                />
                            )}
                            <ToggleControl label={__('Require Terms Agreement', 'global-event-countdown')} checked={showTerms} onChange={() => setAttributes({ showTerms: !showTerms })} />
                            
                            <TextControl 
                                label={__('Success Message', 'global-event-countdown')} 
                                value={successMessage} 
                                onChange={(val) => setAttributes({ successMessage: val })} 
                            />

                            <hr />
                            
                            <p style={{fontSize: '13px', fontWeight: '600', marginBottom: '10px', marginTop: '15px', textTransform: 'uppercase', color: '#555'}}>{__('Email Settings', 'global-event-countdown')}</p>
                            
                            <TextControl 
                                label={__('Subject Line', 'global-event-countdown')} 
                                value={emailSubject} 
                                onChange={(val) => setAttributes({ emailSubject: val })} 
                            />
                            <TextareaControl 
                                label={__('Message Body', 'global-event-countdown')} 
                                value={emailMessage} 
                                onChange={(val) => setAttributes({ emailMessage: val })} 
                                help="You can use plain text or simple HTML." 
                            />
                            {/* NEW: QR Toggle */}
                            <ToggleControl 
                                label={__('Include QR Code in Email', 'global-event-countdown')} 
                                checked={includeQrCode} 
                                onChange={() => setAttributes({ includeQrCode: !includeQrCode })} 
                                help="Adds a scannable badge with the user's name."
                            />
                        </>
                    )}
                </PanelBody>

                <PanelBody title={__('Server Status', 'global-event-countdown')} initialOpen={false}>
                    {isFetchingMock && <Spinner />}
                    {!isFetchingMock && mockEventData && (
                        <div style={{ padding: '10px', background: '#f0f0f0', borderRadius: '4px' }}>
                            <p><strong>API Title:</strong> {mockEventData.title}</p>
                            <p><strong>API Message:</strong> {mockEventData.secret_message}</p>
                        </div>
                    )}
                </PanelBody>

                <PanelBody title={__('Waitlist Subscribers', 'global-event-countdown')} initialOpen={false} onToggle={(isOpen) => isOpen && fetchSubscribers()}>
                    {loadingSubs && <Spinner />}
                    {!loadingSubs && (
                        <div className="subscriber-list-panel">
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                                <Button variant="secondary" onClick={fetchSubscribers} isSmall style={{ flex: 1 }}>Refresh</Button>
                                <Button variant="primary" onClick={downloadCSV} isSmall style={{ flex: 1 }}>Export CSV</Button>
                            </div>
                            {maxAttendees > 0 && (
                                <p style={{fontSize: '12px', color: '#666', borderBottom: '1px solid #eee', paddingBottom: '8px'}}>
                                    Capacity: <strong>{subscribers.length} / {maxAttendees}</strong>
                                </p>
                            )}
                            {subscribers.length === 0 ? <p>No subscribers yet.</p> : (
                                <ul className="subscriber-list">
                                    {subscribers.map((sub) => (
                                        <li key={sub.id}>
                                            <span className="sub-name">{sub.name}</span>
                                            <span className="sub-email">{sub.email}</span>
                                            {sub.phone && <span className="sub-date">📞 {sub.phone}</span>}
                                            <span className="sub-date">{sub.date}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </PanelBody>
            </InspectorControls>

            <div { ...blockProps } className={`${blockProps.className} ${statusClass}`}>
                <div className="countdown-wrapper">
                    <h2 className="event-title">{eventTitle}</h2>
                    <div className="timer-display">{countdownTime === 'N/A' ? 'Set a date...' : countdownTime}</div>
                    {displayStatus === 'complete' && <div className="event-complete-badge">{eventStartedMessage}</div>}
                </div>
                
                {showForm && (
                    <div className="block-form-section">
                        <SignupForm showPhone={showPhone} showTerms={showTerms} />
                    </div>
                )}
            </div>
        </>
    );
}