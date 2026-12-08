import { enabled } from './config';
import { forumChildren } from './data';

export function forumCardView(row, config, tr, link, recent) {
  const children = forumChildren(row);
  return m('section.EcSubforums-row', { style: enabled(config.category_color) && row.color ? { '--ec-subforums-category': row.color } : undefined }, [
    m('.EcSubforums-main', [
      m('.EcSubforums-icon', { 'aria-hidden': 'true' }, m('i', { className: row.icon })),
      m('.EcSubforums-copy', [
        m('h2.EcSubforums-title', link(row, row.name, false)),
        enabled(config.description) && row.description ? m('p.EcSubforums-description', row.description) : null,
        enabled(config.counts) && m('.EcSubforums-counts', [
          m('span', tr('forums_discussions', { count: row.count == null ? '—' : row.count.toLocaleString() })),
          children.length > 0 && m('span', tr('forums_children', { count: children.length })),
        ]),
        enabled(config.children) && children.length > 0 && m('nav.EcSubforums-children', { 'aria-label': tr('forums_children_label') },
          children.map(child => link(child, [m('i.far.fa-folder', { 'aria-hidden': 'true' }), m('span', child.name)], true))),
      ]),
    ]),
    enabled(config.recent) && m('aside.EcSubforums-latest', { 'aria-label': tr('forums_latest') }, recent),
  ]);
}
