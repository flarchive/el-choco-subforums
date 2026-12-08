import app from 'flarum/forum/app';
import Page from 'flarum/common/components/Page';
import { extend } from 'flarum/common/extend';
import Button from 'flarum/common/components/Button';
import LinkButton from 'flarum/common/components/LinkButton';
import IndexPage from 'flarum/forum/components/IndexPage';
import IndexSidebar from 'flarum/forum/components/IndexSidebar';
import PageStructure from 'flarum/forum/components/PageStructure';
import extractText from 'flarum/common/utils/extractText';
import { id, enabled, readConfig } from './config';
import { canShowForums } from './data';
import { SubforumsBoard } from './board';

let selected = null;
const config = () => readConfig(app.forum);
const tr = key => app.translator.trans(id + '.forum.' + key);
const board = () => m('.EcSubforums-container', {}, [m(SubforumsBoard, { key: app.session.user?.id() || 'guest', config: config() })]);

export class SubforumsPage extends Page {
  oninit(vnode) {
    super.oninit(vnode);
    this.bodyClass = 'App--subforums';
    app.setTitle(extractText(tr('forums_title')));
    app.setTitleCount(0);
    app.history.push('el-choco.subforums', extractText(tr('forums_title')));
  }
  view() {
    return m(PageStructure, { className: 'EcSubforumsPage', sidebar: () => m(IndexSidebar) }, [
      LinkButton.component({ className: 'Button EcSubforums-back', href: app.route('index'), icon: 'fas fa-stream', onclick: () => { selected = 'feed'; } }, tr('forums_feed')),
      board(),
    ]);
  }
}

app.initializers.add(id, () => {
  app.routes['el-choco.subforums'] = { path: '/subforums', component: SubforumsPage };
  app.beforeMount(() => {
    if (enabled(config().integration) && app.data.kobaltSettings) app.data.kobaltSettings.subforums = '0';

  extend('flarum/forum/components/IndexPage', 'contentItems', function (items) {
    const settings = config();
    if (!canShowForums({ enabled: enabled(settings.integration), tagsReady: Object.hasOwn(app.routes || {}, 'tag') && !!app.store?.models?.tags,
      index: app.current.matches(IndexPage, { routeName: 'index' }), params: app.search?.state.params?.() || {}, page: m.route.param('page') })) return;
    if (!items.has('discussionList')) return;
    const mode = selected || (settings.default_view === 'feed' ? 'feed' : 'forums');
    items.add('elChocoSubforumsSwitch', m('.EcSubforums-switch', { role: 'group', 'aria-label': tr('forums_view') },
      ['feed', 'forums'].map(value => Button.component({ className: 'Button' + (mode === value ? ' Button--primary' : ''),
        icon: value === 'feed' ? 'fas fa-stream' : 'far fa-folder-open', 'aria-pressed': String(mode === value),
        onclick: () => { selected = value; },
      }, tr(value === 'feed' ? 'forums_feed' : 'forums_title')))), 101);
    if (mode === 'forums') {
      items.setContent('discussionList', board());
      items.remove('toolbar');
      items.remove('kobaltComposer');
    }
  });
  extend('flarum/forum/components/IndexSidebar', 'navItems', function (items) {
    const settings = config();
    if (enabled(settings.navigation)) items.add('elChocoSubforums', LinkButton.component({
      icon: 'far fa-folder-open', href: app.route('el-choco.subforums'), active: app.current.matches(SubforumsPage),
    }, tr('forums_title')), 85);
    if (!enabled(settings.integration) || !items.has('allDiscussions')) return;
    const link = items.get('allDiscussions');
    if (!link?.attrs) return;
    const original = link.attrs.onclick;
    link.attrs.onclick = function (event) {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && (event.button == null || event.button === 0)) selected = 'feed';
      return original?.call(this, event);
    };
  });
  });
}, 100);
