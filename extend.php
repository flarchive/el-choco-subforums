<?php

use Flarum\Extend;

$settings = new Extend\Settings();
foreach (json_decode(file_get_contents(__DIR__.'/settings.json'), true, flags: JSON_THROW_ON_ERROR) as $name => $default) {
    $settings->default('el-choco-subforums.'.$name, $default)
        ->serializeToForum('elChocoSubforums_'.$name, 'el-choco-subforums.'.$name);
}

return [
    (new Extend\Frontend('forum'))->route('/subforums', 'el-choco.subforums')
        ->js(__DIR__.'/js/dist/forum.js')->css(__DIR__.'/less/forum.less'),
    (new Extend\Frontend('admin'))->js(__DIR__.'/js/dist/admin.js')->css(__DIR__.'/less/admin.less'),
    new Extend\Locales(__DIR__.'/locale'),
    $settings,
];
