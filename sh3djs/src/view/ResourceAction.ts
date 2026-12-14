/*
 * Converted from Sweet Home 3D JS 7.5.2's ResourceAction.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * ResourceAction.js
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
 * Creates an action with properties retrieved from a resource bundle
 * in which key starts with <code>actionPrefix</code>.
 * The first form creates a disabled action, the second one an action enabled or not at creation, which may run a method of a controller.
 * @author Emmanuel Puybaret
 */
class ResourceAction extends AbstractAction {
    /**
     * Other property keys for Sweet Home 3D.
     */
    public static readonly RESOURCE_CLASS: string = "ResourceClass";
    public static readonly RESOURCE_PREFIX: string = "ResourcePrefix";
    public static readonly VISIBLE: string = "Visible";
    public static readonly POPUP: string = "Popup";
    public static readonly TOGGLE_BUTTON_GROUP: string = "ToggleButtonGroup";
    public static readonly TOOL_BAR_ICON: string = "ToolBarIcon";

    private readonly controller: ResourceAction.Target | undefined;
    private readonly controllerMethod: string | undefined;
    private readonly parameters: unknown[] | undefined;

    /**
     * @param preferences   user preferences used to retrieve localized description of the action
     * @param resourceClass the class used as a context to retrieve localized properties of the action, or a resource family
     * @param actionPrefix  prefix used in resource bundle to search action properties
     */
    public constructor(preferences: UserPreferences, resourceClass: string | ClassOf<Controller>, actionPrefix: string);
    /**
     * @param preferences   user preferences used to retrieve localized description of the action
     * @param resourceClass the class used as a context to retrieve localized properties of the action, or a resource family
     * @param actionPrefix  prefix used in resource bundle to search action properties
     * @param enabled <code>true</code> if the action should be enabled at creation
     * @param controller the controller object holding the method to invoke
     * @param controllerMethod the controller method to invoke
     * @param parameters action parameters
     */
    public constructor(preferences: UserPreferences, resourceClass: string | ClassOf<Controller>, actionPrefix: string, enabled: boolean,
                       controller?: ResourceAction.Target, controllerMethod?: string, parameters?: unknown[]);
    public constructor(preferences: UserPreferences, resourceClass: string | ClassOf<Controller>, actionPrefix: string, enabled: boolean = false,
                       controller?: ResourceAction.Target, controllerMethod?: string, parameters?: unknown[]) {
        super();
        this.putValue(ResourceAction.RESOURCE_CLASS, resourceClass);
        this.putValue(ResourceAction.RESOURCE_PREFIX, actionPrefix);
        this.putValue(ResourceAction.VISIBLE, true);
        this.readActionProperties(preferences, resourceClass, actionPrefix);
        this.setEnabled(enabled);
        this.controller = controller;
        this.controllerMethod = controllerMethod;
        this.parameters = parameters;
        preferences.addPropertyChangeListener("LANGUAGE", {
            propertyChange: (ev: PropertyChangeEvent): void => {
                this.readActionProperties(ev.getSource() as UserPreferences,
                    this.getValue(ResourceAction.RESOURCE_CLASS) as string | ClassOf<Controller>,
                    this.getValue(ResourceAction.RESOURCE_PREFIX) as string);
            }
        });
    }

    /**
     * Reads from the properties of this action.
     */
    private readActionProperties(preferences: UserPreferences, resourceClass: string | ClassOf<Controller>, actionPrefix: string): void {
        const propertyPrefix = actionPrefix + ".";
        this.putValue(AbstractAction.NAME, this.getOptionalString(preferences, resourceClass, propertyPrefix + AbstractAction.NAME, true));
        this.putValue(AbstractAction.DEFAULT, this.getValue(AbstractAction.NAME));
        this.putValue(ResourceAction.POPUP, this.getOptionalString(preferences, resourceClass, propertyPrefix + ResourceAction.POPUP, true));
        this.putValue(AbstractAction.SHORT_DESCRIPTION, this.getOptionalString(preferences, resourceClass, propertyPrefix + AbstractAction.SHORT_DESCRIPTION, false));
        this.putValue(AbstractAction.LONG_DESCRIPTION, this.getOptionalString(preferences, resourceClass, propertyPrefix + AbstractAction.LONG_DESCRIPTION, false));
        const smallIcon = this.getOptionalString(preferences, resourceClass, propertyPrefix + AbstractAction.SMALL_ICON, false);
        if (smallIcon != null) {
            this.putValue(AbstractAction.SMALL_ICON, smallIcon);
        }
        const toolBarIcon = this.getOptionalString(preferences, resourceClass, propertyPrefix + ResourceAction.TOOL_BAR_ICON, false);
        if (toolBarIcon != null) {
            this.putValue(ResourceAction.TOOL_BAR_ICON, toolBarIcon);
        }
        const propertyKey = propertyPrefix + AbstractAction.ACCELERATOR_KEY;
        let acceleratorKey = this.getOptionalString(preferences, resourceClass, propertyKey + "." + OperatingSystem.getName(), false);
        if (acceleratorKey == null) {
            acceleratorKey = this.getOptionalString(preferences, resourceClass, propertyKey, false);
        }
        if (acceleratorKey != null) {
            this.putValue(AbstractAction.ACCELERATOR_KEY, acceleratorKey);
        }
        const mnemonicKey = this.getOptionalString(preferences, resourceClass, propertyPrefix + AbstractAction.MNEMONIC_KEY, false);
        if (mnemonicKey != null) {
            this.putValue(AbstractAction.MNEMONIC_KEY, mnemonicKey);
        }
    }

    /**
     * Returns the value of <code>propertyKey</code> in <code>preferences</code>,
     * or <code>null</code> if the property doesn't exist.
     */
    private getOptionalString(preferences: UserPreferences, resourceClass: string | ClassOf<Controller>, propertyKey: string, label: boolean): string | null {
        try {
            const localizedText = label
                ? ResourceAction.getLocalizedLabelText(preferences, resourceClass, propertyKey)
                : preferences.getLocalizedString(resourceClass, propertyKey);
            if (localizedText != null && localizedText.length > 0) {
                return localizedText;
            } else {
                return null;
            }
        } catch (ex) {
            return null;
        }
    }

    /**
     * Returns a localized text for menus items and labels depending on the system.
     */
    public static getLocalizedLabelText(preferences: UserPreferences, resourceClass: string | ClassOf<Controller>, resourceKey: string,
                                        resourceParameters?: unknown[]): string {
        let localizedString = preferences.getLocalizedString(resourceClass, resourceKey, resourceParameters);
        const locale = Locales.getDefault();
        // Locale.getDefault().getLanguage(): the language alone, with no country; none when the browser has no usable language
        const language = locale == null ? null : locale.split("_")[0];
        if (language === "zh" // CHINESE
                || language === "ja" // JAPANESE
                || language === "ko" // KOREAN
                || language === "uk") { // Ukrainian
            const openingBracketIndex = localizedString.indexOf("(");
            if (openingBracketIndex !== -1) {
                const closingBracketIndex = localizedString.indexOf(")");
                if (openingBracketIndex === closingBracketIndex - 2) {
                    const c = localizedString.charAt(openingBracketIndex + 1);
                    if (c >= "A" && c <= "Z") {
                        localizedString = localizedString.substring(0, openingBracketIndex)
                            + localizedString.substring(closingBracketIndex + 1);
                    }
                }
            }
        }
        return localizedString;
    }

    /**
     * Returns the URL of the given key for a key matching a URL like an icon.
     */
    public getURL(propertyKey: string): string | null {
        const url = this.getValue(propertyKey);
        if (url == null) {
            return null;
        }
        if (typeof url !== "string") {
            throw new TypeError("The value of " + propertyKey + " is not a URL");
        }
        return url.indexOf("://") === -1 ? ZIPTools.getScriptFolder() + url : url;
    }

    /**
     * Calls the method on the controller given in constructor.
     * Unsupported operation without a controller. Subclasses should override this method if they want
     * to associate a real action to this class.
     */
    public actionPerformed(ev?: Event): unknown {
        if (this.controller != null && this.controllerMethod != null) {
            const method = this.controller[this.controllerMethod];
            if (typeof method !== "function") {
                throw new TypeError(this.controllerMethod + " is not a function of the controller");
            }
            return method.apply(this.controller, this.parameters);
        } else {
            return super.actionPerformed(ev);
        }
    }
}

namespace ResourceAction {
    /** The controller an action calls a method of by name. */
    export interface Target {
        [method: string]: unknown;
    }
}
