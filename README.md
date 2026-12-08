# Subforums

A traditional forum overview for Flarum 2, with child categories, recent activity and styling that follows your theme.

## Features

- Primary tags become forum rows; child tags become subforum links.
- Optional descriptions, native discussion counts and a separate group for secondary tags.
- Two recent active discussions per category, with author, avatar and date.
- Switch between the overview and the discussion feed on the standard homepage.
- An independent `/subforums` page, also available when homepage integration is disabled.
- Optional sidebar link, configurable default view, spacing, corners and category accents.
- Theme colors, mobile layouts, narrow content areas and right-to-left layouts use scoped CSS and native Flarum variables.
- English and German translations. Built JavaScript is included; Node.js is not needed on your server.

## Requirements

Flarum **2.0.2 or newer in the 2.x series**, PHP **8.3+**, and enabled Flarum Tags 2.x. This package does not support Flarum 1.x.

## Installation

Once the package is published on Packagist:

```sh
composer require el-choco/subforums:"^0.1@beta"
php flarum migrate
php flarum cache:clear
```

Enable **Subforums** in Administration. Configure it under its extension settings. This initial build is **0.1.0-beta.2**, intended for compatibility testing. Before Packagist publication, use the ZIP/path-repository instructions supplied separately.

The overview respects FoF Blog’s native hide-tags setting, including children and secondary blog/wiki categories. Renaming Blog to Wiki through Linguist does not affect the integration. Turning the hide setting off restores their normal visibility.

## Theme compatibility

The homepage integration extends the standard Flarum `IndexPage.contentItems` discussion-list slot. It does not replace the complete page or change native discussion-list data. Search results, tag pages, filtered lists and later pagination pages retain their normal discussion view. Clicking **All Discussions** returns to the feed. A selected view is kept in application memory until a full reload.

The independent `/subforums` page uses Flarum's native page structure and sidebar. For themes that replace the homepage or omit its discussion-list slot, turn off homepage integration and add a menu link to `/subforums`. Themes with substantially different page structures, such as Avocado, require individual testing and may need an adapter. Compatibility with every third-party theme is not guaranteed.

The extension uses native `--body-bg`, `--text-color`, `--muted-color`, `--control-bg`, `--primary-color`, `--link-color` and `--border-radius` values, with fallbacks. It contains no Kobalt CSS dependencies and no global CSS overrides.

When homepage integration is enabled, Kobalt beta.3's built-in subforum switch is suppressed in the frontend payload before Kobalt reads its configuration. The saved Kobalt setting is not modified and returns when Subforums is disabled. If you use only the independent page, disable Kobalt's own overview manually if you do not want both views. Avoid enabling multiple extensions that replace the homepage discussion-list slot.

## Data and performance

Existing tags and discussions are read through Flarum's API using the current visitor's permissions. No new categories, posts, tables or external services are created. Category counts are the native tag counts; child counts are not added to them again.

Recent discussions are loaded when their row approaches the viewport, with at most three concurrent requests. Each request examines up to ten discussions sorted by activity and retains two matching the category or its children. Unrelated globally sticky discussions are excluded; if they fill the bounded API result, fewer recent discussions may be displayed. The author shown is the last-post author, when available. Disabling recent activity eliminates these per-row requests.

## Development

```sh
cd js
npm install
npm run build
npm test
```

The source was extracted from the independently developed Kobalt overview. No FoF Categories source code is included. This extension offers overlapping category-overview functionality; it is not affiliated with FriendsOfFlarum.

MIT License · el-choco

---

# Deutsch

**Subforums** ergänzt Flarum 2 um eine klassische Forenübersicht. Vorhandene Haupt-Tags bilden die Foren, untergeordnete Tags die Unterforen. Dazu kommen auf Wunsch Beschreibungen, native Diskussionszahlen und zwei zuletzt aktive Diskussionen mit Benutzer, Avatar und Datum.

## Einrichtung

Voraussetzungen: **Flarum 2.0.2+ innerhalb der 2.x-Reihe**, **PHP 8.3+** und aktivierte **Flarum Tags 2.x**. Keine Unterstützung für Flarum 1.x.

Nach Veröffentlichung auf Packagist:

```sh
composer require el-choco/subforums:"^0.1@beta"
php flarum migrate
php flarum cache:clear
```

Anschließend **Subforums** aktivieren. Vor der Packagist-Veröffentlichung die separat mitgelieferte ZIP-Anleitung mit lokalem Composer-Repository verwenden. Diese erste Version **0.1.0-beta.2** dient zum Testen der Kompatibilität.

## Einstellungen

- **Startseitenintegration:** Umschaltung zwischen Unterforen und Diskussionsfeed.
- **Standardansicht:** Unterforen oder Diskussionsfeed beim ersten Aufruf.
- **Navigation:** Link zur eigenständigen Seite `/subforums`.
- **Inhalte:** Beschreibungen, Unterkategorien, Zähler, letzte Diskussionen und sekundäre Tags einzeln schalten.
- **Darstellung:** Großzügige oder kompakte Abstände, Theme-Rundung, runde oder eckige Karten sowie Kategorie-Farbakzente.

Suche, Kategorieansichten, gefilterte Listen und Folgeseiten bleiben normale Diskussionslisten. **Alle Diskussionen** öffnet den Feed. Eine gewählte Ansicht gilt bis zum vollständigen Neuladen.

## Themes und Kobalt

Die Ansicht übernimmt die normalen Flarum-Theme-Farben. Die eigenen CSS-Regeln sind auf die Extension begrenzt. Schmale Inhaltsbereiche, Mobilgeräte und Schreibrichtungen werden berücksichtigt.

Bei Themes mit komplett eigener Startseite die Integration deaktivieren und `/subforums` im Menü verlinken. Für Sonderfälle wie Avocado ist ein individueller Test beziehungsweise Adapter notwendig. Eine Kompatibilität mit jedem Theme kann nicht zugesichert werden.

Bei aktivierter Integration wird Kobalts eingebaute Unterforenansicht im Frontend automatisch unterdrückt. Die gespeicherte Kobalt-Einstellung bleibt erhalten. Nach Deaktivierung dieser Extension erscheint die ursprüngliche Kobalt-Ansicht wieder. Beim ausschließlichen Einsatz der separaten Seite Kobalts eigene Ansicht bei Bedarf manuell ausschalten. Mehrere Erweiterungen, die denselben Startseitenbereich ersetzen, sollten nicht gleichzeitig aktiviert werden.

## Daten und Grenzen

Die Extension liest vorhandene Tags und Diskussionen über die Flarum-API mit den Rechten des aktuellen Besuchers. Es werden keine neuen Foren, Beiträge, Tabellen oder externen Dienste angelegt. Die Diskussionszahlen stammen direkt aus Tags und werden nicht mit Unterkategorien aufsummiert.

Letzte Diskussionen werden erst in der Nähe des sichtbaren Bereichs geladen, mit höchstens drei gleichzeitigen Anfragen. Aus bis zu zehn nach Aktivität sortierten Diskussionen werden zwei passende ausgewählt. Fremde globale Sticky-Themen werden entfernt; dadurch können bei vielen Stickies weniger Treffer übrig bleiben. Angezeigt wird der Autor des letzten Beitrags, soweit vorhanden. Ohne aktivierte letzte Diskussionen entfallen diese zusätzlichen Anfragen.

Die Umsetzung wurde aus der eigenständig entwickelten Kobalt-Ansicht herausgelöst. Es wurde kein Quellcode aus FoF Categories übernommen. MIT-Lizenz · el-choco.

Die Übersicht beachtet FoF Blogs Ausblendung für Blog-/Wiki-Kategorien einschließlich Unterkategorien und sekundärer Tags. Eine Umbenennung per Linguist ändert daran nichts. Ist die Ausblendung ausgeschaltet, erscheinen die Kategorien wieder normal.
