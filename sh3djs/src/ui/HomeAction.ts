/*
 * Converted from Sweet Home 3D JS 7.5.2's HomePane.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomePane.js
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */

/**
 * An action of the home's pane: what <code>perform</code> does, with the texts, the icons and the shortcut the resources of <code>HomePane</code> give its name.
 * Without <code>perform</code> the action is only a name the menus of a desktop have: running it is refused.
 */
class HomeAction extends ResourceAction {
    private readonly perform: ((ev?: Event) => void) | null;

    public constructor(preferences: UserPreferences, name: string, enabled: boolean, perform: ((ev?: Event) => void) | null) {
        super(preferences, "HomePane", name, enabled);
        this.perform = perform;
    }

    public override actionPerformed(ev?: Event): void {
        if (this.perform == null) {
            super.actionPerformed(ev);
        } else {
            this.perform(ev);
        }
    }

    /** Returns the text of <code>key</code>, or an empty one when the action has none. */
    public getText(key: string): string {
        const text = this.getValue(key);
        return typeof text === "string" ? text : "";
    }

    public isSelected(): boolean {
        return this.getValue(AbstractAction.SELECTED_KEY) === true;
    }

    public setSelected(selected: boolean): void {
        this.putValue(AbstractAction.SELECTED_KEY, selected);
    }

    public isVisible(): boolean {
        return this.getValue(ResourceAction.VISIBLE) === true;
    }

    public setVisible(visible: boolean): void {
        this.putValue(ResourceAction.VISIBLE, visible);
    }

    /** Puts this action in <code>group</code>: selecting it unselects the others. */
    public joinGroup(group: HomeAction[], selected: boolean): void {
        group.push(this);
        this.putValue(ResourceAction.TOGGLE_BUTTON_GROUP, group);
        this.setSelected(selected);
        this.addPropertyChangeListener((ev: PropertyChangeEvent): void => {
            if (ev.getPropertyName() === AbstractAction.SELECTED_KEY && ev.getNewValue() === true) {
                for (const other of group) {
                    if (other !== this && other.isSelected()) {
                        other.setSelected(false);
                    }
                }
            }
        });
    }

    public isInGroup(): boolean {
        return this.getValue(ResourceAction.TOGGLE_BUTTON_GROUP) != null;
    }
}
