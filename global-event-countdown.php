<?php
/**
 * Plugin Name:       Global Event Countdown
 * Description:       A block for displaying a global countdown timer with a waitlist.
 * Requires at least: 6.1
 * Requires PHP:      7.0
 * Version:           0.1.0
 * Author:            The WordPress Contributors
 * License:           GPL-2.0-or-later
 * Text Domain:       global-event-countdown
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// 1. Register Block
function event_countdown_block_init() {
    register_block_type( __DIR__ . '/build' );
}
add_action( 'init', 'event_countdown_block_init' );

// 2. Register Hidden "Waitlist Subscriber" Database Entry
function event_countdown_register_cpt() {
    register_post_type( 'waitlist_subscriber', array(
        'public' => false,  // Don't show on frontend
        'show_ui' => true,  // Show in admin (optional, useful for debugging)
        'label'  => 'Waitlist Subscribers',
        'supports' => array( 'title', 'custom-fields' ), // Title = Name, Meta = Email
        'capabilities' => array(
            'create_posts' => 'do_not_allow', // Only allow creation via API
        ),
        'map_meta_cap' => true,
    ));
}
add_action( 'init', 'event_countdown_register_cpt' );

// 3. Register REST API Routes
add_action( 'rest_api_init', function() {
    
    // POST: Save a new subscriber (Public)
    register_rest_route( 'event-countdown/v1', '/signup', array(
        'methods' => 'POST',
        'callback' => 'event_countdown_handle_signup',
        'permission_callback' => '__return_true',
    ));

    // GET: Get list of subscribers (Admin Only)
    register_rest_route( 'event-countdown/v1', '/subscribers', array(
        'methods' => 'GET',
        'callback' => 'event_countdown_get_subscribers',
        'permission_callback' => function() {
            return current_user_can( 'edit_posts' );
        },
    ));

    // GET: Public Count (For Scarcity Logic)
    register_rest_route( 'event-countdown/v1', '/count', array(
        'methods' => 'GET',
        'callback' => 'event_countdown_get_count',
        'permission_callback' => '__return_true', // Public
    ));

    // GET: Event Status Proxy (Existing)
    register_rest_route( 'event-countdown/v1', '/event-status', array(
        'methods' => 'GET',
        'callback' => 'event_countdown_fetch_remote_data',
        'permission_callback' => '__return_true',
    ));

    // GET: Export CSV (Admin Only)
    register_rest_route( 'event-countdown/v1', '/export-csv', array(
        'methods' => 'GET',
        'callback' => 'event_countdown_export_csv',
        'permission_callback' => function() {
            return current_user_can( 'edit_posts' );
        },
    ));
});

// --- API Callback: Save Subscriber ---
function event_countdown_handle_signup( $request ) {
    $params = $request->get_json_params();
    
    // HONEYPOT
    if ( ! empty( $params['confirm_human'] ) ) { return rest_ensure_response( array( 'success' => true, 'id' => 0 ) ); }

    $name = sanitize_text_field( $params['name'] ?? '' );
    $email = sanitize_email( $params['email'] ?? '' );
    $phone = sanitize_text_field( $params['phone'] ?? '' );
    $terms = !empty($params['terms']);
    
    // Get custom email data
    $custom_subject = sanitize_text_field( $params['email_subject'] ?? '' );
    $custom_message = wp_kses_post( $params['email_message'] ?? '' );
    $include_qr = !empty($params['include_qr']) ? $params['include_qr'] : false;

    if ( ! is_email( $email ) || empty( $name ) ) {
        return new WP_Error( 'invalid_data', 'Invalid Name or Email', array( 'status' => 400 ) );
    }

    $existing = get_posts(array( 'post_type' => 'waitlist_subscriber', 'meta_key' => '_subscriber_email', 'meta_value' => $email, 'post_status' => 'publish', 'numberposts' => 1 ));
    if ( ! empty($existing) ) { return new WP_Error( 'email_exists', 'This email is already on the waitlist.', array( 'status' => 400 ) ); }

    $post_id = wp_insert_post( array( 'post_type' => 'waitlist_subscriber', 'post_title' => $name, 'post_status' => 'publish' ));
    if ( is_wp_error( $post_id ) ) { return $post_id; }

    update_post_meta( $post_id, '_subscriber_email', $email );
    if ($phone) update_post_meta( $post_id, '_subscriber_phone', $phone );
    update_post_meta( $post_id, '_subscriber_terms', $terms ? 'yes' : 'no' );

    // Email logic
    $site_name = get_bloginfo( 'name' );
    $subject = !empty($custom_subject) ? $custom_subject : "You're on the list! - $site_name";
    
    $headers = array('Content-Type: text/html; charset=UTF-8');
    
    // Build Message
    if ( !empty($custom_message) ) {
        $message_content = wpautop( $custom_message );
    } else {
        $message_content = "<p>Thanks for joining the waitlist for our upcoming event!</p>";
        $message_content .= "<p>We will notify you at <strong>$email</strong> as soon as we launch.</p>";
    }

    $message  = "<html><body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333;'>";
    $message .= "<div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;'>";
    $message .= "<h2 style='color: #0073aa;'>Hi $name,</h2>";
    $message .= $message_content;
    
    // CONDITIONALLY Embed the QR Code
    if ( $include_qr ) {
        // Generate QR Code URL
        $qr_data = urlencode( $name );
        $qr_src = "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data={$qr_data}";

        $message .= "<div style='text-align:center; margin: 30px 0; padding: 20px; background: #f9f9f9; border-radius: 8px;'>";
        $message .= "<p style='margin-bottom: 10px; font-weight: bold; color: #555;'>Your Event Badge</p>";
        $message .= "<img src='{$qr_src}' alt='{$name}' style='border: 4px solid #fff; box-shadow: 0 2px 5px rgba(0,0,0,0.1);' />";
        $message .= "</div>";
    }

    $message .= "<p style='font-size: 12px; color: #999; margin-top: 30px;'><em>- The $site_name Team</em></p>";
    $message .= "</div>";
    $message .= "</body></html>";

    wp_mail( $email, $subject, $message, $headers );

    return rest_ensure_response( array( 'success' => true, 'id' => $post_id ) );
}

function event_countdown_get_subscribers() {
    $posts = get_posts( array( 'post_type' => 'waitlist_subscriber', 'posts_per_page' => -1, 'post_status' => 'publish' ));
    $data = array();
    foreach ( $posts as $post ) {
        $data[] = array(
            'id' => $post->ID,
            'name' => $post->post_title,
            'email' => get_post_meta( $post->ID, '_subscriber_email', true ),
            'phone' => get_post_meta( $post->ID, '_subscriber_phone', true ), 
            'date' => get_the_date( 'M j, Y', $post->ID ),
        );
    }
    return rest_ensure_response( $data );
}

function event_countdown_get_count() {
    $count = wp_count_posts('waitlist_subscriber');
    return rest_ensure_response( array( 'count' => (int)$count->publish ) );
}

function event_countdown_fetch_remote_data() {
    $url = 'https://jsonplaceholder.typicode.com/todos/1';
    $response = wp_remote_get( $url );
    
    if ( is_wp_error( $response ) ) {
        return new WP_Error( 'rest_api_fetch_error', 'Error fetching data', array( 'status' => 500 ) );
    }
    
    $body = wp_remote_retrieve_body( $response );
    $data = json_decode( $body, true );
    
    $mock_event_data = array(
        'title' => 'Product Launch Countdown',
        'date'  => '2026-01-01T10:00:00', 
        'status' => $data['completed'] ? 'Completed' : 'Pending', 
        'secret_message' => 'The next version will be awesome!',
    );
    
    return rest_ensure_response( $mock_event_data );
}

function event_countdown_export_csv() {
    $posts = get_posts( array( 'post_type' => 'waitlist_subscriber', 'posts_per_page' => -1, 'post_status' => 'publish' ));
    if ( empty( $posts ) ) { return new WP_Error( 'no_subscribers', 'No subscribers found.', array( 'status' => 404 ) ); }

    header( 'Content-Type: text/csv; charset=utf-8' );
    header( 'Content-Disposition: attachment; filename=waitlist-subscribers.csv' );
    $output = fopen( 'php://output', 'w' );

    fputcsv( $output, array( 'ID', 'Name', 'Email', 'Phone', 'Agreed to Terms', 'Date Signed Up' ) );

    foreach ( $posts as $post ) {
        fputcsv( $output, array(
            $post->ID,
            $post->post_title,
            get_post_meta( $post->ID, '_subscriber_email', true ),
            get_post_meta( $post->ID, '_subscriber_phone', true ), 
            get_post_meta( $post->ID, '_subscriber_terms', true ), 
            get_the_date( 'Y-m-d H:i:s', $post->ID )
        ));
    }
    fclose( $output );
    exit;
}