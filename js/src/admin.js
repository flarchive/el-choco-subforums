import app from 'flarum/admin/app';
import ExtensionPage from 'flarum/admin/components/ExtensionPage';
import Admin from 'flarum/common/extenders/Admin';
import Link from 'flarum/common/components/Link';
import { defaults, id } from './config';

const tr = key => app.translator.trans(id + '.admin.' + key);
const groups = [
  ['integration_group', [['integration', 'bool'], ['default_view', 'select', ['forums', 'feed']], ['navigation', 'bool']]],
  ['content_group', [['description', 'bool'], ['children', 'bool'], ['counts', 'bool'], ['recent', 'bool'], ['secondary', 'bool']]],
  ['appearance_group', [['density', 'select', ['comfortable', 'compact']], ['corners', 'select', ['theme', 'rounded', 'square']], ['category_color', 'bool']]],
];

export class SubforumsSettings extends ExtensionPage {
  content() {
    const base = app.forum.attribute('baseUrl') || '';
    return m('.container.EcSubforumsSettings', [
      m('section.EcSubforumsSettings-intro', [m('h2', tr('title')), m('p', tr('help')),
        Link.component({ className: 'Button', href: base.replace(/\/$/, '') + '/subforums', external: true, target: '_blank', rel: 'noopener' }, tr('open'))]),
      m('form', { onsubmit: this.saveSettings.bind(this) }, [
        ...groups.map(([group, fields]) => m('section.EcSubforumsSettings-section', [m('h3', tr(group)),
          ...fields.map(([name, type, choices]) => this.buildSettingComponent({ type, setting: id + '.' + name,
            default: defaults[name], label: tr(name), help: tr(name + '_help'),
            ...(choices ? { options: Object.fromEntries(choices.map(value => [value, tr('options.' + value)])) } : {}),
          })),
        ])),
        m('.EcSubforumsSettings-save', this.submitButton()),
      ]),
    ]);
  }
}
export const extend = [new Admin(id).page(SubforumsSettings)];
