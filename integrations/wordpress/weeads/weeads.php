<?php
/**
 * Plugin Name: WeeAds
 * Plugin URI:  https://adnow-production.up.railway.app/plateformes/wordpress
 * Description: Emplacements publicitaires WeeAds (native/bannière) via shortcode [weeads] ou widget — rémunération à l'impression.
 * Version:     1.0.0
 * Author:      WeeAds
 * Author URI:  https://adnow-production.up.railway.app
 * License:     GPL-2.0-or-later
 * Text Domain: weeads
 */

if (!defined('ABSPATH')) {
    exit;
}

const WEEADS_OPTION_KEY = 'weeads_api_key';
const WEEADS_SDK_URL    = 'https://adnow-production.up.railway.app/sdk/weeads.js';

/* -------------------------------------------------------------------------
 * Réglages (Réglages → WeeAds)
 * ---------------------------------------------------------------------- */

add_action('admin_menu', function () {
    add_options_page('WeeAds', 'WeeAds', 'manage_options', 'weeads', 'weeads_settings_page');
});

add_action('admin_init', function () {
    register_setting('weeads', WEEADS_OPTION_KEY, [
        'type'              => 'string',
        'sanitize_callback' => function ($value) {
            $value = trim((string) $value);
            return (str_starts_with($value, 'wa_live_') || $value === '') ? $value : '';
        },
    ]);
});

function weeads_settings_page(): void
{
    ?>
    <div class="wrap">
        <h1>WeeAds</h1>
        <p>
            Colle la clé API de ton placement <strong>Site web</strong> créé sur
            <a href="https://adnow-production.up.railway.app" target="_blank" rel="noopener">weeads.com</a>,
            puis insère des emplacements avec le shortcode <code>[weeads]</code> ou
            <code>[weeads format="banner"]</code>.
        </p>
        <form method="post" action="options.php">
            <?php settings_fields('weeads'); ?>
            <table class="form-table" role="presentation">
                <tr>
                    <th scope="row"><label for="weeads_api_key">Clé API de placement</label></th>
                    <td>
                        <input type="text" id="weeads_api_key" name="<?php echo esc_attr(WEEADS_OPTION_KEY); ?>"
                               value="<?php echo esc_attr(get_option(WEEADS_OPTION_KEY, '')); ?>"
                               class="regular-text" placeholder="wa_live_…">
                    </td>
                </tr>
            </table>
            <?php submit_button(); ?>
        </form>
    </div>
    <?php
}

/* -------------------------------------------------------------------------
 * SDK + emplacements
 * ---------------------------------------------------------------------- */

add_action('wp_enqueue_scripts', function () {
    $key = get_option(WEEADS_OPTION_KEY, '');
    if (!$key) {
        return;
    }
    wp_enqueue_script('weeads-sdk', WEEADS_SDK_URL, [], '1.0.0', ['strategy' => 'async']);
    add_filter('script_loader_tag', function ($tag, $handle) use ($key) {
        if ($handle === 'weeads-sdk') {
            $tag = str_replace(' src=', ' data-key="' . esc_attr($key) . '" src=', $tag);
        }
        return $tag;
    }, 10, 2);
});

/** Shortcode [weeads format="native|banner"] */
add_shortcode('weeads', function ($atts) {
    if (!get_option(WEEADS_OPTION_KEY, '')) {
        return current_user_can('manage_options')
            ? '<p><em>[WeeAds] Renseigne ta clé API dans Réglages → WeeAds.</em></p>'
            : '';
    }
    $atts   = shortcode_atts(['format' => 'native'], $atts, 'weeads');
    $format = in_array($atts['format'], ['native', 'banner'], true) ? $atts['format'] : 'native';
    return '<div class="weeads-slot" data-format="' . esc_attr($format) . '"></div>';
});

/** Widget « Annonce WeeAds » pour les sidebars. */
add_action('widgets_init', function () {
    register_widget(WeeAds_Widget::class);
});

class WeeAds_Widget extends WP_Widget
{
    public function __construct()
    {
        parent::__construct('weeads_widget', 'Annonce WeeAds', [
            'description' => 'Affiche un emplacement publicitaire WeeAds.',
        ]);
    }

    public function widget($args, $instance)
    {
        echo $args['before_widget'];
        echo do_shortcode('[weeads format="' . esc_attr($instance['format'] ?? 'native') . '"]');
        echo $args['after_widget'];
    }

    public function form($instance)
    {
        $format = $instance['format'] ?? 'native';
        ?>
        <p>
            <label for="<?php echo esc_attr($this->get_field_id('format')); ?>">Format :</label>
            <select id="<?php echo esc_attr($this->get_field_id('format')); ?>"
                    name="<?php echo esc_attr($this->get_field_name('format')); ?>">
                <option value="native" <?php selected($format, 'native'); ?>>Native</option>
                <option value="banner" <?php selected($format, 'banner'); ?>>Bannière</option>
            </select>
        </p>
        <?php
    }

    public function update($new_instance, $old_instance)
    {
        return ['format' => in_array($new_instance['format'] ?? '', ['native', 'banner'], true) ? $new_instance['format'] : 'native'];
    }
}
