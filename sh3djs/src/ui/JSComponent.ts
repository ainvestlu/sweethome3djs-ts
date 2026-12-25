/*
 * Converted from Sweet Home 3D JS 7.5.2's toolkit.js (JSComponent) on 2026-12-24, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * toolkit.js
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
 * The root class for additional UI components. Its view is a <code>&lt;template&gt;</code> of the page, cloned and localized by <code>Templates</code>: no HTML text is
 * ever parsed (ruling P6-C).
 * @author Renaud Pawlak
 * @author Emmanuel Puybaret
 */
class JSComponent {
    protected readonly preferences: UserPreferences;
    protected readonly container: HTMLElement;
    private readonly listeners: JSComponent.Registration[] = [];

    /**
     * @param preferences the current user preferences
     * @param template the <code>&lt;template&gt;</code> of the page whose content is the view of this component (a null template: the component creates an empty
     *     <code>div</code> for the root node), or, with <code>useElementAsRootHTMLElement</code>, the element that is the root node
     * @param useElementAsRootHTMLElement <code>true</code> if <code>template</code> is the element to use as the root node of this component;
     *     an element given without it is a legacy <code>div</code> template, which is refused
     */
    public constructor(preferences: UserPreferences, template: HTMLTemplateElement | HTMLElement | null, useElementAsRootHTMLElement?: boolean) {
        this.preferences = preferences;
        if (template == null) {
            this.container = this.createContainer(null);
        } else if (template instanceof HTMLTemplateElement) {
            this.container = this.createContainer(Templates.instantiate(template, preferences));
        } else if (useElementAsRootHTMLElement === true) {
            this.container = template;
        } else {
            throw new IllegalArgumentError("A view is a <template> of the page: an element is only given as the root node of a component");
        }
    }

    /**
     * Makes the root element of this component around <code>content</code>, the localized content of its template (<code>null</code> for none).
     * Caution: this method is called from the constructor.
     */
    protected createContainer(content: DocumentFragment | null): HTMLElement {
        const container = document.createElement("div");
        if (content != null) {
            container.appendChild(content);
        }
        return container;
    }

    /**
     * Returns the HTML element used to view this component.
     */
    public getHTMLElement(): HTMLElement {
        return this.container;
    }

    /**
     * Returns the user preferences used to localize this component.
     */
    public getUserPreferences(): UserPreferences {
        return this.preferences;
    }

    /**
     * Returns <code>true</code> if element is or is child of candidateParent, <code>false</code> otherwise.
     */
    public static isElementContained(element: Element | null, candidateParent: Element | null): boolean {
        if (element == null || candidateParent == null) {
            return false;
        }
        let currentParent: Element | null = element;
        do {
            if (currentParent === candidateParent) {
                return true;
            }
            currentParent = currentParent.parentElement;
        } while (currentParent != null);
        return false;
    }

    /**
     * Substitutes all the place holders in the text with localized labels. The result is a text, never markup.
     * @param preferences the current user preferences
     */
    public static substituteWithLocale(preferences: UserPreferences, text: string): string {
        return TemplateText.substitute(text, (resourceClass: string, key: string): string =>
            ResourceAction.getLocalizedLabelText(preferences, resourceClass, key));
    }

    /**
     * Returns the localized text defined for the given <code>resourceClass</code> + <code>propertyKey</code>.
     */
    public getLocalizedLabelText(resourceClass: string | ClassOf<Controller>, propertyKey: string, resourceParameters?: unknown[]): string {
        return ResourceAction.getLocalizedLabelText(this.preferences, resourceClass, propertyKey, resourceParameters);
    }

    /**
     * Attaches the given component to a child DOM element, becoming a child component.
     * @param name the component's name, which matches child DOM element name (as defined in {@link JSComponent#getElement})
     * @param component child component instance
     */
    public attachChildComponent(name: string, component: JSComponent): void {
        const parent = this.getElement(name);
        if (parent == null) {
            throw new IllegalArgumentError("No element named " + name + " in this component");
        }
        parent.appendChild(component.getHTMLElement());
    }

    /**
     * Registers the given listener on given elements(s) and removes them when this component is disposed.
     */
    public registerEventListener(elements: EventTarget | EventTarget[] | NodeList | HTMLCollection | null | undefined, eventName: string,
                                 listener: (ev: Event) => void): void {
        if (elements == null) {
            return;
        }
        let targets: EventTarget[] = [];
        if (elements instanceof NodeList || elements instanceof HTMLCollection) {
            for (let i = 0; i < elements.length; i++) {
                targets.push(elements[i]);
            }
        } else if (Array.isArray(elements)) {
            targets = elements;
        } else {
            targets = [elements];
        }
        for (const target of targets) {
            target.addEventListener(eventName, listener, false);
        }
        this.listeners.push({ eventName, listener, elements: targets });
    }

    /**
     * Registers the given property change listener on object and removes it when this component is disposed.
     */
    public registerPropertyChangeListener(object: JSComponent.PropertyChangeSource, propertyName: string, listener: PropertyChangeSupport.Listener): void {
        object.addPropertyChangeListener(propertyName, listener);
        this.listeners.push({ propertyName, listener, object });
    }

    /**
     * Releases all listeners registered with {@link JSComponent#registerEventListener}
     */
    private unregisterEventListeners(): void {
        for (const registration of this.listeners) {
            if ("eventName" in registration) {
                for (const target of registration.elements) {
                    target.removeEventListener(registration.eventName, registration.listener);
                }
            } else {
                registration.object.removePropertyChangeListener(registration.propertyName, registration.listener);
            }
        }
    }

    /**
     * Returns the named element that corresponds to the given name within this component.
     * A named element shall define the "name" attribute (for instance an input), or
     * a "data-name" attribute if the name attribute is not supported.
     */
    public getElement(name: string): HTMLElement | null {
        const element = this.container.querySelector<HTMLElement>("[name='" + name + "']");
        return element != null ? element : this.container.querySelector<HTMLElement>("[data-name='" + name + "']");
    }

    /**
     * Returns the element that matches the given query selector within this component.
     * @param query css selector to be applied on children elements
     */
    public findElement(query: string): HTMLElement | null {
        return this.container.querySelector<HTMLElement>(query);
    }

    /**
     * Returns the elements that match the given query selector within this component.
     * @param query css selector to be applied on children elements
     */
    public findElements(query: string): NodeListOf<HTMLElement> {
        return this.container.querySelectorAll<HTMLElement>(query);
    }

    /**
     * Releases any resource or listener associated with this component, when it's disposed.
     * Override to perform custom clean.
     * Don't forget to call super method: JSComponent.prototype.dispose()
     */
    public dispose(): void {
        this.unregisterEventListeners();
    }

    /**
     * @param value option's value
     * @param text option's display text
     * @param selected <code>true</code> if selected, default <code>false</code>
     */
    public static createOptionElement(value: string, text: string, selected?: boolean): HTMLOptionElement {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = text;
        if (selected !== undefined) {
            option.selected = selected;
        }
        return option;
    }
}

namespace JSComponent {
    /** An object whose property changes a component listens to (a controller, the user preferences, a home). */
    export interface PropertyChangeSource {
        addPropertyChangeListener(propertyName: string, listener: PropertyChangeSupport.Listener): void;
        removePropertyChangeListener(propertyName: string, listener: PropertyChangeSupport.Listener): void;
    }

    /** A listener a component registered on elements, or on an object that tells property changes, to take back when it is disposed. */
    export type Registration = { eventName: string; listener: (ev: Event) => void; elements: EventTarget[] }
        | { propertyName: string; listener: PropertyChangeSupport.Listener; object: PropertyChangeSource };
}
