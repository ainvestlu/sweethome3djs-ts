/*
 * LocationPanel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the location button and panel of the time and season bar (sh3djs/src/three/LightingBar.ts), where the home's latitude,
 * longitude and time zone are set (the lighting plan, Task 4, the owner's request T4-E). Its look is sh3djs/lib/lighting-bar.css; its logic is LocationModel's.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The location button of the bar, showing the home's place ("49.61° N 6.13° E" after a pin), and its panel: the latitude, the longitude, the time zone and the north of the home's
 * compass. A change is made through a new <code>CompassController</code> of the home, as the compass dialog makes it: one undoable edit, the home modified. The
 * button stays hidden until the bar is given how to make those controllers ({@link #setCompassControllers}). The bar opens and closes the panel.
 */
class LocationPanel {
    private readonly home: Home;
    private readonly document: Document;
    /** The button that opens the panel: a pin and the place. */
    public readonly button: HTMLButtonElement;
    /** The panel, hidden until the button opens it. */
    public readonly panel: HTMLElement;
    private readonly place: HTMLElement;
    private readonly latitude: HTMLInputElement;
    private readonly longitude: HTMLInputElement;
    private readonly timeZone: HTMLSelectElement;
    /** The house's orientation: the angle of the compass's north, which turns the sun and leaves the plan as it is. */
    private readonly north: HTMLInputElement;
    /** The sun's elevation and azimuth at the camera's time. */
    private readonly readout: HTMLElement;
    /** "Location not set", shown while the latitude and the longitude are both 0. */
    private readonly unset: HTMLElement;
    /** The time zone the longitude suggests, a hint only. */
    private readonly hint: HTMLElement;
    /** The switch of the shadow lines (beta). */
    private readonly lines: HTMLInputElement;
    /** The options of the zone select, in order. */
    private zones: HTMLOptionElement[] = [];
    private controllers: (() => CompassController) | null = null;
    private readonly texts: LocationModel.Texts;

    /** Makes the button and the panel of <code>home</code>'s place, named <code>id</code>, their words in <code>language</code>; the bar places them. */
    public constructor(home: Home, document: Document, id: string, language: string) {
        this.home = home;
        this.document = document;
        const texts = LocationModel.textsOf(language);
        this.texts = texts;
        this.button = document.createElement("button");
        this.button.className = "lighting-bar-location";
        this.button.type = "button";
        this.button.hidden = true;
        this.button.setAttribute("title", texts.location);
        this.button.setAttribute("aria-haspopup", "true");
        this.button.setAttribute("aria-controls", id + "-location");
        const pin = document.createElementNS(LightingBar.SVG, "svg");
        pin.setAttribute("viewBox", "0 0 24 24");
        pin.setAttribute("aria-hidden", "true");
        const path = document.createElementNS(LightingBar.SVG, "path");
        path.setAttribute("d", "M12 2.2a6.8 6.8 0 0 0-6.8 6.8c0 5 6.8 12.8 6.8 12.8s6.8-7.8 6.8-12.8A6.8 6.8 0 0 0 12 2.2zm0 9.3a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z");
        pin.appendChild(path);
        this.button.appendChild(pin);
        this.place = this.create("span", "lighting-bar-place", this.button);
        this.panel = this.create("div", "lighting-bar-menu lighting-bar-location-panel", null);
        this.panel.id = id + "-location";
        this.panel.hidden = true;
        this.panel.setAttribute("role", "group");
        this.panel.setAttribute("aria-label", texts.location);
        this.readout = this.create("output", "lighting-bar-sun-readout", this.panel);
        this.readout.setAttribute("aria-label", texts.sun);
        // a slider moves it many times a second: it is no live region (an output is one by default, aria-live off says so)
        this.readout.setAttribute("aria-live", "off");
        this.latitude = this.field(texts.latitude, "lighting-bar-latitude", this.create("input", "lighting-bar-input lighting-bar-latitude", null));
        this.latitude.type = "text";
        this.latitude.addEventListener("change", (): void => {
            const value = LocationModel.parseLatitude(this.latitude.value);
            this.modify(value == null ? null : (controller: CompassController): void => {
                controller.setLatitudeInDegrees(value);
            });
        });
        this.longitude = this.field(texts.longitude, "lighting-bar-longitude", this.create("input", "lighting-bar-input lighting-bar-longitude", null));
        this.longitude.type = "text";
        this.longitude.addEventListener("change", (): void => {
            const value = LocationModel.parseLongitude(this.longitude.value);
            this.modify(value == null ? null : (controller: CompassController): void => {
                controller.setLongitudeInDegrees(value);
            });
        });
        this.unset = this.create("p", "lighting-bar-warning", this.panel);
        this.unset.textContent = texts.notSet;
        this.unset.setAttribute("role", "status");
        this.timeZone = this.field(texts.timeZone, "lighting-bar-time-zone", this.create("select", "lighting-bar-select lighting-bar-time-zone", null));
        this.timeZone.addEventListener("change", (): void => {
            const zone = this.timeZone.value;
            this.modify((controller: CompassController): void => {
                controller.setTimeZone(zone);
            });
        });
        this.hint = this.create("p", "lighting-bar-hint", this.panel);
        this.north = this.field(texts.north, "lighting-bar-north", this.create("input", "lighting-bar-input lighting-bar-north", null));
        this.north.type = "number";
        this.north.step = "any";
        this.north.addEventListener("change", (): void => {
            const value = LocationModel.parseNorth(this.north.value);
            this.modify(value == null ? null : (controller: CompassController): void => {
                controller.setNorthDirectionInDegrees(value);
            });
        });
        const noons = this.create("div", "lighting-bar-noons", this.panel);
        for (const noon of [{kind: "summer", label: texts.summerNoon}, {kind: "equinox", label: texts.equinoxNoon}, {kind: "winter", label: texts.winterNoon}] as const) {
            const button = this.create("button", "lighting-bar-noon lighting-bar-noon-" + noon.kind, noons);
            button.type = "button";
            button.textContent = noon.label;
            button.addEventListener("click", (): void => {
                this.setNoon(noon.kind);
            });
        }
        const switchRow = this.create("label", "lighting-bar-option lighting-bar-lines-row", this.panel);
        this.lines = this.create("input", "lighting-bar-check lighting-bar-lines", switchRow);
        this.lines.type = "checkbox";
        this.lines.addEventListener("change", (): void => {
            ShadowLinesModel.setOn(this.home, this.lines.checked);
        });
        this.create("span", "lighting-bar-option-text", switchRow).textContent = ShadowLinesModel.textsOf(language).switchLabel;
        this.update();
    }

    /**
     * Sets how to make a <code>CompassController</code> of the home (one per change, so each reads the compass as it is), or null: the button is shown only with
     * one.
     */
    public setCompassControllers(controllers: (() => CompassController) | null): void {
        this.controllers = controllers;
        this.button.hidden = controllers == null;
    }

    /** Shows the home's compass: the place on the button, the fields' texts, the zone selected (offered when it was not). */
    public update(): void {
        const compass = this.home.getCompass();
        const latitude = Angles.toDegrees(compass.getLatitude());
        const longitude = Angles.toDegrees(compass.getLongitude());
        const zone = compass.getTimeZone();
        this.unset.hidden = !LocationModel.isUnset(compass.getLatitude(), compass.getLongitude());
        this.hint.textContent = LocationModel.suggestion(this.texts, longitude);
        this.hint.hidden = !this.unset.hidden;
        const place = LocationModel.placeLabel(latitude, longitude);
        this.place.textContent = place;
        this.button.setAttribute("aria-label", this.texts.location + ": " + place);
        this.latitude.value = LocationModel.latitudeText(latitude);
        this.longitude.value = LocationModel.longitudeText(longitude);
        this.north.value = LocationModel.northText(Angles.toDegrees(compass.getNorthDirection()));
        if (!this.zones.some((option: HTMLOptionElement): boolean => option.value === zone)) {
            for (const option of this.zones) {
                this.timeZone.removeChild(option);
            }
            this.zones = LocationModel.timeZoneIds(zone).map((id: string): HTMLOptionElement => {
                const option = this.document.createElement("option");
                option.value = id;
                option.textContent = LocationModel.zoneLabel(id);
                return this.timeZone.appendChild(option);
            });
        }
        for (const option of this.zones) {
            option.selected = option.value === zone;
        }
        this.updateSun();
        this.updateSwitch();
    }

    /** Shows the sun's apparent elevation and azimuth at the current camera's time. */
    public updateSun(): void {
        const light = ShadowLinesModel.sunAt(this.home.getCompass(), this.home.getCamera().getTime());
        this.readout.textContent = LocationModel.sunReadout(this.texts, light.elevation, light.azimuth);
    }

    /** Checks the shadow lines box of the home's setting. */
    public updateSwitch(): void {
        this.lines.checked = ShadowLinesModel.isOn(this.home);
    }

    /** Sets both cameras' time to the solar noon of the June solstice (<code>kind</code> summer in the north, winter in the south), the December one or the March equinox. */
    private setNoon(kind: "summer" | "equinox" | "winter"): void {
        const compass = this.home.getCompass();
        const year = new Date(this.home.getCamera().getTime()).getUTCFullYear();
        const instant = kind === "equinox" ? ShadowLinesModel.equinoxInstant(compass, year) : ShadowLinesModel.seasonInstant(compass, kind, year);
        LightingBarModel.setTime(this.home, instant.cameraTime);
        this.home.setModified(true);
    }

    /**
     * Modifies the compass through a new controller given its value by <code>set</code>, as the compass dialog does; a typed value that is no angle
     * (<code>set</code> null) shows the compass again.
     */
    private modify(set: ((controller: CompassController) => void) | null): void {
        if (set == null || this.controllers == null) {
            this.update();
        } else {
            const controller = this.controllers();
            set(controller);
            controller.modifyCompass();
        }
    }

    /** Puts <code>control</code> in a labelled row of the panel, named by <code>className</code>, and returns it. */
    private field<T extends HTMLElement>(label: string, className: string, control: T): T {
        const row = this.create("label", "lighting-bar-field " + className + "-field", this.panel);
        this.create("span", "lighting-bar-field-text", row).textContent = label;
        row.appendChild(control);
        return control;
    }

    /** Returns a new element <code>tag</code> of the class <code>className</code>, appended to <code>parent</code> unless it is <code>null</code>. */
    private create<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent: HTMLElement | null): HTMLElementTagNameMap[K] {
        const element = this.document.createElement(tag);
        element.className = className;
        if (parent != null) {
            parent.appendChild(element);
        }
        return element;
    }
}
