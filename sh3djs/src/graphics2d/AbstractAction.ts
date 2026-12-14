/*
 * Converted from Sweet Home 3D JS 7.5.2's graphics2d.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * graphics2d.js
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Copyright (c) 1997, 2013, Oracle and/or its affiliates. All rights reserved.
 * DO NOT ALTER OR REMOVE COPYRIGHT NOTICES OR THIS FILE HEADER.
 *
 * This code is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 2 only, as
 * published by the Free Software Foundation.  Oracle designates this
 * particular file as subject to the "Classpath" exception as provided
 * by Oracle in the LICENSE file that accompanied OpenJDK 8 source code.
 *
 * This code is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE.  See the GNU General Public License
 * version 2 for more details (a copy is included in the LICENSE file that
 * accompanied this code).
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */

/**
 * Creates an empty action.
 * Adapted from javax.swing.AbstractAction
 * @author Georges Saab
 */
class AbstractAction {
    // Useful constants that can be used as the storage-retrieval key
    // when setting or getting one of this object's properties (text
    // or icon).

    /**
     * Not currently used.
     */
    public static readonly DEFAULT: string = "Default";

    /**
     * The key used for storing the <code>String</code> name
     * for the action, used for a menu or button.
     */
    public static readonly NAME: string = "Name";

    /**
     * The key used for storing a short <code>String</code>
     * description for the action, used for tooltip text.
     */
    public static readonly SHORT_DESCRIPTION: string = "ShortDescription";

    /**
     * The key used for storing a longer <code>String</code>
     * description for the action, could be used for context-sensitive help.
     */
    public static readonly LONG_DESCRIPTION: string = "LongDescription";

    /**
     * The key used for storing a small <code>Icon</code>, such
     * as <code>ImageIcon</code>.  This is typically used with
     * menus such as <code>JMenuItem</code>.
     * <p>If the same <code>Action</code> is used with menus and buttons you'll
     * typically specify both a <code>SMALL_ICON</code> and a
     * <code>LARGE_ICON_KEY</code>.  The menu will use the
     * <code>SMALL_ICON</code> and the button will use the
     * <code>LARGE_ICON_KEY</code>.
     */
    public static readonly SMALL_ICON: string = "SmallIcon";

    /**
     * The key used to determine the command <code>String</code> for the
     * <code>ActionEvent</code> that will be created when an
     * <code>Action</code> is going to be notified as the result of
     * residing in a <code>Keymap</code> associated with a
     * <code>JComponent</code>.
     */
    public static readonly ACTION_COMMAND_KEY: string = "ActionCommandKey";

    /**
     * The key used for storing a <code>KeyStroke</code> to be used as the
     * accelerator for the action.
     */
    public static readonly ACCELERATOR_KEY: string = "AcceleratorKey";

    /**
     * The key used for storing an <code>Integer</code> that corresponds to
     * one of the <code>KeyEvent</code> key codes.  The value is
     * commonly used to specify a mnemonic.  For example:
     * <code>myAction.putValue(Action.MNEMONIC_KEY, KeyEvent.VK_A)</code>
     * sets the mnemonic of <code>myAction</code> to 'a', while
     * <code>myAction.putValue(Action.MNEMONIC_KEY, KeyEvent.getExtendedKeyCodeForChar('\u0444'))</code>
     * sets the mnemonic of <code>myAction</code> to Cyrillic letter "Ef".
     */
    public static readonly MNEMONIC_KEY: string = "MnemonicKey";

    /**
     * The key used for storing a <code>Boolean</code> that corresponds
     * to the selected state.  This is typically used only for components
     * that have a meaningful selection state.  For example,
     * <code>JRadioButton</code> and <code>JCheckBox</code> make use of
     * this but instances of <code>JMenu</code> don't.
     * <p>This property differs from the others in that it is both read
     * by the component and set by the component.  For example,
     * if an <code>Action</code> is attached to a <code>JCheckBox</code>
     * the selected state of the <code>JCheckBox</code> will be set from
     * that of the <code>Action</code>.  If the user clicks on the
     * <code>JCheckBox</code> the selected state of the <code>JCheckBox</code>
     * <b>and</b> the <code>Action</code> will <b>both</b> be updated.
     */
    public static readonly SELECTED_KEY: string = "SwingSelectedKey";

    /**
     * The key used for storing an <code>Integer</code> that corresponds
     * to the index in the text (identified by the <code>NAME</code>
     * property) that the decoration for a mnemonic should be rendered at.  If
     * the value of this property is greater than or equal to the length of
     * the text, it will treated as -1.
     */
    public static readonly DISPLAYED_MNEMONIC_INDEX_KEY: string = "SwingDisplayedMnemonicIndexKey";

    /**
     * The key used for storing an <code>Icon</code>.  This is typically
     * used by buttons, such as <code>JButton</code> and
     * <code>JToggleButton</code>.
     * <p>If the same <code>Action</code> is used with menus and buttons you'll
     * typically specify both a <code>SMALL_ICON</code> and a
     * <code>LARGE_ICON_KEY</code>.  The menu will use the
     * <code>SMALL_ICON</code> and the button the <code>LARGE_ICON_KEY</code>.
     */
    public static readonly LARGE_ICON_KEY: string = "SwingLargeIconKey";

    private enabled: boolean = true;

    /** The values put with a key other than "enabled", in the order the keys were first put; null until one is. */
    private arrayTable: Map<string, unknown> | null = null;

    private changeSupport: PropertyChangeSupport | null = null;

    /**
     * Unsupported operation. Subclasses should override this method if they want
     * to associate a real action to this class.
     * @param ev
     */
    public actionPerformed(ev?: Event): void {
        throw new UnsupportedOperationError();
    }

    /**
     * Gets the <code>Object</code> associated with the specified key.
     * @param key a string containing the specified <code>key</code>
     * @return the binding <code>Object</code> stored with this key; if there
     *          are no keys, it will return <code>null</code>
     */
    public getValue(key: string): unknown {
        if (key === "enabled") {
            return this.enabled;
        }
        if (this.arrayTable == null) {
            return null;
        }
        const value = this.arrayTable.get(key);
        return value !== undefined ? value : null;
    }

    /**
     * Sets the <code>Value</code> associated with the specified key.
     * @param key  the <code>String</code> that identifies the stored object
     * @param newValue the <code>Object</code> to store using this key
     */
    public putValue(key: string, newValue: unknown): void {
        let oldValue: unknown = null;
        if (key === "enabled") {
            // Treat putValue("enabled") the same way as a call to setEnabled, but for a value that is not a boolean, which disables the action
            const enabled = typeof newValue === "boolean" && newValue;
            newValue = enabled;
            oldValue = this.enabled;
            this.enabled = enabled;
        } else {
            if (this.arrayTable == null) {
                this.arrayTable = new Map<string, unknown>();
            }
            if (this.arrayTable.has(key)) {
                oldValue = this.arrayTable.get(key);
            }
            // Remove the entry for key if newValue is null
            // else put in the newValue for key.
            if (newValue == null) {
                this.arrayTable.delete(key);
            } else {
                this.arrayTable.set(key, newValue);
            }
        }
        this.firePropertyChange(key, oldValue, newValue);
    }

    /**
     * Returns true if the action is enabled.
     * @return true if the action is enabled, false otherwise
     */
    public isEnabled(): boolean {
        return this.enabled;
    }

    /**
     * Sets whether the Action is enabled.
     * @param enabled true to enable the action, false to disable it
     */
    public setEnabled(enabled: boolean): void {
        if (this.enabled != enabled) {
            this.enabled = enabled;
            this.firePropertyChange("enabled", !enabled, enabled);
        }
    }

    /**
     * Returns an array of <code>Object</code> which are keys for
     * which values have been set for this <code>AbstractAction</code>,
     * or <code>null</code> if no keys have values set.
     * @return an array of key objects, or <code>null</code> if no keys have values set
     */
    public getKeys(): string[] | null {
        if (this.arrayTable == null) {
            return null;
        }
        const keys: string[] = [];
        this.arrayTable.forEach((value: unknown, key: string): void => {
            keys.push(key);
        });
        return keys;
    }

    /**
     * Supports reporting bound property changes.  This method can be called
     * when a bound property has changed and it will send the appropriate
     * <code>PropertyChangeEvent</code> to any registered listener.
     */
    protected firePropertyChange(propertyName: string, oldValue: unknown, newValue: unknown): void {
        if (this.changeSupport != null) {
            this.changeSupport.firePropertyChange(propertyName, oldValue, newValue);
        }
    }

    /**
     * Adds a <code>PropertyChangeListener</code> to the listener list.
     * The listener is registered for all properties.
     * <p>A <code>PropertyChangeEvent</code> will get fired in response to setting
     * a bound property, e.g. <code>setFont</code>, <code>setBackground</code>,
     * or <code>setForeground</code>.
     * Note that if the current component is inheriting its foreground,
     * background, or font from its container, then no event will be
     * fired in response to a change in the inherited property.
     * @param listener The <code>PropertyChangeListener</code> to be added
     */
    public addPropertyChangeListener(listener: PropertyChangeSupport.Listener): void {
        if (this.changeSupport == null) {
            this.changeSupport = new PropertyChangeSupport(this);
        }
        this.changeSupport.addPropertyChangeListener(listener);
    }

    /**
     * Removes a <code>PropertyChangeListener</code> from the listener list.
     * This removes a <code>PropertyChangeListener</code> that was registered
     * for all properties.
     * @param listener  the <code>PropertyChangeListener</code> to be removed
     */
    public removePropertyChangeListener(listener: PropertyChangeSupport.Listener): void {
        if (this.changeSupport != null) {
            this.changeSupport.removePropertyChangeListener(listener);
        }
    }

    /**
     * Returns an array of all the <code>PropertyChangeListener</code>s added
     * to this AbstractAction with addPropertyChangeListener().
     * @return all of the <code>PropertyChangeListener</code>s added or an empty
     *         array if no listeners have been added
     */
    public getPropertyChangeListeners(): PropertyChangeSupport.Listener[] {
        if (this.changeSupport == null) {
            return [];
        }
        return this.changeSupport.getPropertyChangeListeners();
    }
}
