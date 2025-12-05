document.addEventListener('DOMContentLoaded', () => {
    const blocks = document.querySelectorAll('.wp-block-event-countdown-global-event-countdown');
    blocks.forEach(block => {
        initCountdown(block);
        initForm(block);
        initScarcity(block);
    });
});

function initCountdown(block) {
    const display = block.querySelector('.timer-display');
    const targetDate = display?.getAttribute('data-date');
    const startedMessage = block.getAttribute('data-event-started-message') || "Event Started!";
    
    if (!targetDate) return;

    const updateTimer = () => {
        const now = new Date().getTime();
        const distance = new Date(targetDate).getTime() - now;
        
        if (distance < 0) {
            display.innerText = startedMessage;
            block.classList.add('is-status-complete');
            return;
        }
        
        const d = Math.floor(distance / (1000 * 60 * 60 * 24));
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((distance % (1000 * 60)) / 1000);
        display.innerText = `${d}d ${h}h ${m}m ${s}s`;
    };
    updateTimer();
    setInterval(updateTimer, 1000);
}

function initForm(block) {
    const form = block.querySelector('form');
    const formWrapper = block.querySelector('.signup-form-wrapper');
    const welcomeMsg = block.querySelector('.welcome-back-message');
    const errorMsg = block.querySelector('.form-error-message');
    const spotsMsg = block.querySelector('.spots-left-message'); // Get spots message ref
    
    const emailSubject = block.getAttribute('data-email-subject');
    const emailMessage = block.getAttribute('data-email-message');
    const includeQrCode = block.getAttribute('data-include-qr-code');
    
    if (!form || !formWrapper) return;

    if (localStorage.getItem('event_countdown_joined') === 'true') {
        formWrapper.style.display = 'none';
        if (welcomeMsg) welcomeMsg.style.display = 'block';
        return;
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (errorMsg) errorMsg.style.display = 'none';
        
        const btn = form.querySelector('.submit-btn');
        const successMsg = block.querySelector('.signup-form-success');
        const title = block.querySelector('.signup-form-wrapper h3');
        
        const name = form.querySelector('input[name="name"]').value;
        const email = form.querySelector('input[name="email"]').value;
        const phoneInput = form.querySelector('input[name="phone"]');
        const termsInput = form.querySelector('input[name="terms"]');
        
        if (phoneInput && phoneInput.value.trim() !== "") {
            const phoneRegex = /^\+?[0-9\s\-\(\)]{7,20}$/;
            if (!phoneRegex.test(phoneInput.value)) { alert("Please enter a valid phone number."); return; }
        }
        if (termsInput && !termsInput.checked) { alert("You must agree to the terms."); return; }

        btn.classList.add('is-loading');
        btn.innerText = 'Sending...';

        fetch('/wp-json/event-countdown/v1/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                name, 
                email, 
                phone: phoneInput ? phoneInput.value : '',
                terms: termsInput ? termsInput.checked : false,
                confirm_human: form.querySelector('input[name="confirm_human"]').value,
                email_subject: emailSubject,
                email_message: emailMessage,
                include_qr: includeQrCode === 'true'
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.id) {
                if(data.id === 0) { console.log('Spam rejected'); }
                else { localStorage.setItem('event_countdown_joined', 'true'); }

                form.style.display = 'none';
                if (title) title.style.display = 'none';
                if (spotsMsg) spotsMsg.style.display = 'none'; 
                successMsg.style.display = 'block';
            } else {
                if (errorMsg) {
                    errorMsg.innerText = data.message || 'Error signing up.';
                    errorMsg.style.display = 'block';
                } else { alert(data.message); }
            }
        })
        .catch(err => { console.error(err); alert('Network error.'); })
        .finally(() => {
            btn.classList.remove('is-loading');
            btn.innerText = 'Notify Me';
        });
    });
}

function initScarcity(block) {
    const formWrapper = block.querySelector('.signup-form-wrapper');
    const soldOutMsg = block.querySelector('.sold-out-message');
    const spotsMsg = block.querySelector('.spots-left-message');
    const maxAttendees = block.getAttribute('data-max-attendees');

    if (!maxAttendees || !formWrapper || maxAttendees == "0") return;

    fetch('/wp-json/event-countdown/v1/count')
        .then(res => res.json())
        .then(data => {
            const current = parseInt(data.count);
            const max = parseInt(maxAttendees);
            
            if (current >= max) {
                const welcomeMsg = block.querySelector('.welcome-back-message');
                if (welcomeMsg) welcomeMsg.style.display = 'none';
                
                formWrapper.style.display = 'none';
                if (soldOutMsg) soldOutMsg.style.display = 'block';
            } 
            else if (spotsMsg) {
                const remaining = max - current;
                spotsMsg.style.display = 'block';
                spotsMsg.innerText = `🔥 Only ${remaining} spots left!`;
                
                if (remaining <= 5) {
                    spotsMsg.classList.add('is-low-stock');
                }
            }
        })
        .catch(err => console.error(err));
}