=== Global Event Countdown ===
Contributors:       YourGitHubUsername
Tags:               block, countdown, waitlist, event, marketing, lead-generation
Tested up to:       6.4
Stable tag:         1.0.0
Requires at least:  6.1
Requires PHP:       7.4
License:            GPL-2.0-or-later
License URI:        https://www.gnu.org/licenses/gpl-2.0.html

A smart, all-in-one Event Countdown block with an integrated email waitlist, attendee limits, scarcity logic, and CSV data export.

== Description ==

Global Event Countdown is more than just a timer—it is a complete Pre-Launch Marketing Tool. It allows you to display a live countdown to a specific date while simultaneously capturing leads via a built-in waitlist form.

Unlike standard blocks, this plugin handles the entire lifecycle of an event launch: capturing emails, managing capacity ("Sold Out" logic), sending confirmation emails with QR codes, and managing your subscriber data directly from the WordPress Editor.

Key Features:

⏱️ Live Countdown Timer: accurate day/hour/minute/second countdown to your target date.

📝 Integrated Waitlist Form: Captures Name and Email. Optional toggles to collect Phone Numbers and require Terms & Conditions.

📉 Smart Scarcity Logic: Set a "Max Attendees" limit. The block automatically displays "Spots Left" and switches to a "SOLD OUT" state when full.

🧠 User Persistence: Remembers users who have already signed up and shows them a "Welcome Back" message instead of the form.

📩 Automated Emails: Sends an HTML confirmation email to subscribers immediately upon signup, including a unique QR Code badge.

📂 Data Management: View your subscriber list directly in the Block Editor sidebar and Export to CSV with one click.

🎨 Full Customization: Native Gutenberg support for Background colors, Text colors, Typography, Borders, and Spacing.

🛡️ Spam Protection: Built-in Honeypot protection to prevent bot signups.

== Installation ==

Method 1: Production (Zip)

Download the plugin .zip file.

Go to your WordPress Dashboard -> Plugins -> Add New.

Upload the zip file and click "Activate".

Method 2: Development (From GitHub)
If you cloned this repository from GitHub, you must build the assets:

Navigate to the plugin directory in your terminal:
cd wp-content/plugins/global-event-countdown

Install dependencies:
npm install

Build the files:
npm run build (for production) or npm start (for development watching).

== How to Use ==

Add the Block: Open a Post or Page and search for "Global Event Countdown" or type /countdown.

Set the Date: In the sidebar (Inspector Controls), pick your Target Date & Time.

Configure Waitlist:

Toggle "Show Waitlist Form".

Set "Max Attendees" (e.g., 50) to enable the "Spots Left" counter.

Toggle "Collect Phone Number" or "Require Terms" if needed.

Customize Emails: Use the "Email Settings" panel to customize the Subject and Message sent to users.

Export Data: To get your leads, open the "Waitlist Subscribers" panel in the sidebar and click "Export CSV".

== Frequently Asked Questions ==

= Where is the subscriber data stored? =
Data is stored securely in your WordPress database as a custom post type (waitlist_subscriber). This ensures data ownership and privacy.

= Does the QR code work for check-ins? =
Currently, the QR code encodes the user's Name. It acts as a visual badge for the email confirmation.

= Can I style the block? =
Yes! The block supports standard Gutenberg design tools. You can change the background color, text color, border radius, and padding directly in the editor.

== Screenshots ==

Frontend View: The countdown timer with the active waitlist form.

Editor Settings: The sidebar showing Date Picker, Max Attendees, and Email Configuration.

Sold Out State: How the block looks when the attendee limit is reached.

Email Badge: The confirmation email containing the user's unique QR code.

== Changelog ==

= 1.0.0 =

Initial Release.

Added Countdown Timer, Waitlist Form, CSV Export, and Email Notifications.