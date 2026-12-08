import app from 'flarum/forum/app';
import Component from 'flarum/common/Component';
import Button from 'flarum/common/components/Button';
import Link from 'flarum/common/components/Link';
import humanTime from 'flarum/common/utils/humanTime';
import { enabled } from './config';
import { forumRecent, forumTree } from './data';
import { forumCardView } from './card';

const tr = (key, values) => app.translator.trans('el-choco-subforums.forum.' + key, values);
const request = (path, params) => app.request({ url: app.forum.attribute('apiUrl') + path, params, errorHandler() {} });

function safeAvatar(value) {
  if (typeof value !== 'string' || !value) return null;
  try {
    const url = new URL(value, document.baseURI);
    return !url.username && !url.password && (url.protocol === 'https:' || (url.protocol === 'http:' && url.origin === location.origin)) ? url.href : null;
  } catch { return null; }
}

class RecentTopics extends Component {
  oncreate(vnode) {
    this.observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { this.observer.disconnect(); this.attrs.board.enqueue(this.attrs.row); }
    }, { rootMargin: '200px' }) : null;
    if (this.observer) this.observer.observe(vnode.dom);
    else this.attrs.board.enqueue(this.attrs.row);
  }
  onremove() { this.observer?.disconnect(); }
  view() {
    const { board, row } = this.attrs;
    const state = board.latest[row.id];
    if (state?.error) return m('div.EcSubforums-status', [m('p', tr('forums_recent_error')),
      Button.component({ className: 'Button Button--link', onclick: () => board.enqueue(row) }, tr('forums_retry'))]);
    if (!state?.rows) return m('p.EcSubforums-status', { role: 'status' }, tr('forums_loading'));
    if (!state.rows.length) return m('p.EcSubforums-status', tr('forums_empty_topics'));
    return m('div.EcSubforums-topics', state.rows.map(topic => {
      const name = topic.user?.name || tr('forums_deleted_user');
      const avatar = safeAvatar(topic.user?.avatar);
      const date = topic.date ? new Date(topic.date) : null;
      return m('article.EcSubforums-topic', [
        avatar ? m('img.EcSubforums-avatar', { src: avatar, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }) :
          m('span.EcSubforums-avatar.EcSubforums-avatarFallback', { 'aria-hidden': 'true' }, Array.from(String(name))[0]),
        m('.EcSubforums-topicCopy', [
          Link.component({ className: 'EcSubforums-topicTitle', href: app.route('discussion', { id: topic.id, near: topic.number }), title: topic.title }, topic.title),
          m('.EcSubforums-topicMeta', [
            topic.user?.slug ? Link.component({ href: app.route('user', { username: topic.user.slug }) }, name) : m('span', name),
            date && m('time', { datetime: date.toISOString(), title: date.toLocaleString() }, humanTime(date)),
          ]),
        ]),
      ]);
    }));
  }
}

export class SubforumsBoard extends Component {
  oninit(vnode) {
    super.oninit(vnode);
    this.generation = 0;
    this.load();
  }
  onremove() { this.removed = true; this.generation++; this.queue = []; }

  async load() {
    if (this.active > 0) return;
    const generation = ++this.generation;
    this.loading = true;
    this.error = false;
    this.groups = null;
    this.latest = {};
    this.queue = [];
    this.active = 0;
    try {
      const payload = await request('/tags', { include: 'parent' });
      if (!this.removed && this.generation === generation) this.groups = forumTree(payload, {
        hideBlogTags: enabled(app.forum.attribute('blogHideTags')),
        blogTags: app.forum.attribute('blogTags'),
      });
    } catch { if (!this.removed && this.generation === generation) this.error = true; }
    finally { if (!this.removed && this.generation === generation) { this.loading = false; m.redraw(); } }
  }

  enqueue(row) {
    if (this.removed || this.latest[row.id]?.loading || this.latest[row.id]?.rows) return;
    this.latest[row.id] = { loading: true };
    this.queue.push(row);
    this.drain();
    m.redraw();
  }

  drain() {
    while (!this.removed && this.active < 3 && this.queue.length) {
      const row = this.queue.shift();
      const generation = this.generation;
      this.active++;
      request('/discussions', { filter: { tag: row.slug }, sort: '-lastPostedAt', 'page[limit]': 10,
        include: 'lastPostedUser,user,tags',
        'fields[discussions]': 'title,lastPostedAt,createdAt,lastPostNumber,isHidden,lastPostedUser,user,tags',
        'fields[users]': 'username,displayName,slug,avatarUrl',
      }).then(payload => {
        if (!this.removed && generation === this.generation) this.latest[row.id] = { rows: forumRecent(payload, row) };
      }).catch(() => {
        if (!this.removed && generation === this.generation) this.latest[row.id] = { error: true };
      }).finally(() => {
        if (this.removed || generation !== this.generation) return;
        this.active--;
        this.drain();
        m.redraw();
      });
    }
  }

  row(row) {
    return forumCardView(row, this.attrs.config, tr, (tag, children, child) =>
      Link.component({ className: child ? 'EcSubforums-childLink' : '', href: app.route('tag', { tags: tag.slug }) }, children),
    m(RecentTopics, { row, board: this }));
  }

  view() {
    return m('div.EcSubforums', { 'data-density': this.attrs.config.density === 'compact' ? 'compact' : 'comfortable', 'data-corners': ['rounded', 'square'].includes(this.attrs.config.corners) ? this.attrs.config.corners : 'theme' }, [
      m('.EcSubforums-heading', [m('h2', tr('forums_title')),
        Button.component({ className: 'Button Button--icon', icon: 'fas fa-sync-alt', title: tr('forums_refresh'), disabled: this.loading || this.active > 0, onclick: () => this.load() })]),
      this.loading && m('p.EcSubforums-status', { role: 'status' }, tr('forums_loading')),
      this.error && m('.EcSubforums-status', { role: 'alert' }, [m('p', tr('forums_error')),
        Button.component({ className: 'Button', onclick: () => this.load() }, tr('forums_retry'))]),
      this.groups && [
        ...this.groups.roots.map(row => this.row(row)),
        enabled(this.attrs.config.secondary) && this.groups.secondary.length > 0 && m('section.EcSubforums-secondary', [
          m('h2', tr('forums_secondary')), ...this.groups.secondary.map(row => this.row(row)),
        ]),
        !this.groups.roots.length && (!enabled(this.attrs.config.secondary) || !this.groups.secondary.length) && m('p.EcSubforums-status', tr('forums_empty')),
      ],
    ]);
  }
}

