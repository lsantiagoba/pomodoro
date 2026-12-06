import Adw from 'gi://Adw';
import Gdk from 'gi://Gdk';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences, gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class PomodoroPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        window.set_default_size(680, 720);

        const timerPage = new Adw.PreferencesPage({
            title: _('Timer'),
            icon_name: 'alarm-symbolic',
        });
        window.add(timerPage);

        const durationGroup = new Adw.PreferencesGroup({
            title: _('Session durations'),
            description: _('Shape a rhythm that works for you.'),
        });
        timerPage.add(durationGroup);
        this._addSpinRow(durationGroup, settings, 'focus-duration', _('Focus'), _('Minutes of uninterrupted work'), 1, 120);
        this._addSpinRow(durationGroup, settings, 'short-break-duration', _('Short break'), _('A quick pause between sessions'), 1, 60);
        this._addSpinRow(durationGroup, settings, 'long-break-duration', _('Long break'), _('A longer pause after a focus cycle'), 1, 90);
        this._addSpinRow(durationGroup, settings, 'sessions-before-long-break', _('Focus cycle'), _('Sessions before a long break'), 2, 12);

        const flowGroup = new Adw.PreferencesGroup({title: _('Automation')});
        timerPage.add(flowGroup);
        this._addSwitchRow(flowGroup, settings, 'auto-start-breaks', _('Start breaks automatically'), _('Begin the next break without waiting'));
        this._addSwitchRow(flowGroup, settings, 'auto-start-focus', _('Start focus automatically'), _('Begin the next session after a break'));

        const panelGroup = new Adw.PreferencesGroup({title: _('Panel')});
        timerPage.add(panelGroup);
        this._addSwitchRow(panelGroup, settings, 'show-progress-bar', _('Progress bar'), _('A bar under the timer that shrinks as time runs out'));
        this._addColorRow(panelGroup, settings, 'progress-bar-color', _('Focus color'));
        this._addColorRow(panelGroup, settings, 'break-progress-bar-color', _('Break color'));

        const feedbackGroup = new Adw.PreferencesGroup({title: _('Feedback')});
        timerPage.add(feedbackGroup);
        this._addSwitchRow(feedbackGroup, settings, 'show-notifications', _('Notifications'), _('Show a message when the timer finishes'));
        this._addSwitchRow(feedbackGroup, settings, 'play-sound', _('Completion sound'), _('Play the system completion sound'));

        const aboutPage = new Adw.PreferencesPage({title: _('About'), icon_name: 'help-about-symbolic'});
        window.add(aboutPage);
        const supportGroup = new Adw.PreferencesGroup({
            title: _('Focus Timer'),
        });
        aboutPage.add(supportGroup);
        const donateRow = new Adw.ActionRow({
            title: _('Support development'),
            subtitle: _('If Focus Timer helps you, consider making a donation.'),
            activatable: true,
        });
        const donateButton = new Gtk.Button({label: _('Donate'), valign: Gtk.Align.CENTER, css_classes: ['suggested-action']});
        donateButton.connect('clicked', () => Gtk.show_uri(window, 'https://paypal.me/leandrosb3', Gdk.CURRENT_TIME));
        donateRow.add_suffix(donateButton);
        supportGroup.add(donateRow);

        const sourceRow = new Adw.ActionRow({title: _('Source code'), subtitle: 'github.com/lsantiagoba/pomodoro', activatable: true});
        sourceRow.add_suffix(new Gtk.Image({icon_name: 'external-link-symbolic'}));
        sourceRow.connect('activated', () => Gtk.show_uri(window, 'https://github.com/lsantiagoba/pomodoro', Gdk.CURRENT_TIME));
        supportGroup.add(sourceRow);
    }

    _addSpinRow(group, settings, key, title, subtitle, min, max) {
        const row = new Adw.SpinRow({title, subtitle, adjustment: new Gtk.Adjustment({lower: min, upper: max, step_increment: 1, page_increment: 5})});
        settings.bind(key, row, 'value', Gio.SettingsBindFlags.DEFAULT);
        group.add(row);
    }

    _addColorRow(group, settings, key, title) {
        const button = new Gtk.ColorDialogButton({
            dialog: new Gtk.ColorDialog({with_alpha: false}),
            valign: Gtk.Align.CENTER,
        });
        const load = () => {
            const rgba = new Gdk.RGBA();
            if (rgba.parse(settings.get_string(key)))
                button.set_rgba(rgba);
        };
        load();
        const hex = v => Math.round(v * 255).toString(16).padStart(2, '0');
        button.connect('notify::rgba', () => {
            const {red, green, blue} = button.get_rgba();
            const value = `#${hex(red)}${hex(green)}${hex(blue)}`;
            if (value !== settings.get_string(key))
                settings.set_string(key, value);
        });
        settings.connect(`changed::${key}`, load);

        const row = new Adw.ActionRow({title, activatable_widget: button});
        row.add_suffix(button);
        settings.bind('show-progress-bar', row, 'sensitive', Gio.SettingsBindFlags.GET);
        group.add(row);
    }

    _addSwitchRow(group, settings, key, title, subtitle) {
        const row = new Adw.SwitchRow({title, subtitle});
        settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(row);
    }
}
