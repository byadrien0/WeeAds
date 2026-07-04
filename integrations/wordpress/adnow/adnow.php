<?php
/**
 * Plugin Name: Adnow
 * Plugin URI:  https://adnow.online/plateformes/wordpress
 * Description: Emplacements publicitaires Adnow (native/bannière) via shortcode [adnow] ou widget — rémunération à l'impression.
 * Version:     1.0.0
 * Author:      Adnow
 * Author URI:  https://adnow.online
 * License:     GPL-2.0-or-later
 * Text Domain: adnow
 */

if (!defined('ABSPATH')) {
    exit;
}

const ADNOW_OPTION_KEY = 'adnow_api_key';
const ADNOW_SDK_URL    = 'https://adnow.online/sdk/adnow.js';

/* -------------------------------------------------------------------------
 * Réglages (Réglages → Adnow)
 * ---------------------------------------------------------------------- */

add_action('admin_menu', function () {
    add_options_page('Adnow', 'Adnow', 'manage_options', 'adnow', 'adnow_settings_page');
});

add_action('admin_init', function () {
    register_setting('adnow', ADNOW_OPTION_KEY, [
        'type'              => 'string',
        'sanitize_callback' => function ($value) {
            $value = trim((string) $value);
            return (str_starts_with($value, 'adn_live_') || $value === '') ? $value : '';
        },
    ]);
});

function adnow_settings_page(): void
{
    ?>
    <div class="wrap">
        <h1>Adnow</h1>
        <p>
            Colle la clé API de ton placement <strong>Site web</strong> créé sur
            <a href="https://adnow.online" target="_blank" rel="noopener">adnow.online</a>,
            puis insère des emplacements avec le shortcode <code>[adnow]</code> ou
            <code>[adnow format="banner"]</code>.
        </p>
        <form method="post" action="options.php">
            <?php settings_fields('adnow'); ?>
            <table class="form-table" role="presentation">
                <tr>
                    <th scope="row"><label for="adnow_api_key">Clé API de placement</label></th>
                    <td>
                        <input type="text" id="adnow_api_key" name="<?php echo esc_attr(ADNOW_OPTION_KEY); ?>"
                               value="<?php echo esc_attr(get_option(ADNOW_OPTION_KEY, '')); ?>"
                               class="regular-text" placeholder="adn_live_…">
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
    $key = get_option(ADNOW_OPTION_KEY, '');
    if (!$key) {
        return;
    }
    wp_enqueue_script('adnow-sdk', ADNOW_SDK_URL, [], '1.0.0', ['strategy' => 'async']);
    add_filter('script_loader_tag', function ($tag, $handle) use ($key) {
        if ($handle === 'adnow-sdk') {
            $tag = str_replace(' src=', ' data-key="' . esc_attr($key) . '" src=', $tag);
        }
        return $tag;
    }, 10, 2);
});

/** Shortcode [adnow format="native|banner"] */
add_shortcode('adnow', function ($atts) {
    if (!get_option(ADNOW_OPTION_KEY, '')) {
        return current_user_can('manage_options')
            ? '<p><em>[Adnow] Renseigne ta clé API dans Réglages → Adnow.</em></p>'
            : '';
    }
    $atts   = shortcode_atts(['format' => 'native'], $atts, 'adnow');
    $format = in_array($atts['format'], ['native', 'banner'], true) ? $atts['format'] : 'native';
    return '<div class="adnow-slot" data-format="' . esc_attr($format) . '"></div>';
});

/** Widget « Annonce Adnow » pour les sidebars. */
add_action('widgets_init', function () {
    register_widget(Adnow_Widget::class);
});

class Adnow_Widget extends WP_Widget
{
    public function __construct()
    {
        parent::__construct('adnow_widget', 'Annonce Adnow', [
            'description' => 'Affiche un emplacement publicitaire Adnow.',
        ]);
    }

    public function widget($args, $instance)
    {
        echo $args['before_widget'];
        echo do_shortcode('[adnow format="' . esc_attr($instance['format'] ?? 'native') . '"]');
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
