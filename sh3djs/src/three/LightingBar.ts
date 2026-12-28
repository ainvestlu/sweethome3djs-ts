/*
 * LightingBar.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the time and season bar over the home's 3D view, with the light settings menu (the lighting design,
 * docs/superpowers/specs/2026-12-21-lighting-design.md, sections 3, 8 and 9). Its look is sh3djs/lib/lighting-bar.css; its logic is LightingBarModel's.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The time and season bar: a glyph of the light of the moment, the time slider and its label, the date slider and its label, the location button showing the home's
 * place, whose panel sets its latitude, longitude and time zone (LocationPanel), the "No shade" switch of the even white light, and a settings button whose menu chooses the quality, the tone mapping and the sky.
 * The sliders set the time of both cameras of the home once per animation frame while they move, and mark the home modified when a move ends (not undoable, as
 * Java's photo panel); they follow the current camera's time when it changes elsewhere. The menu gives its choice to the lighting, which keeps it in the page's
 * storage. The bar is built with the DOM (no HTML text, no inline style: the tracks' colours are CSS custom properties) and placed by its stylesheet at the bottom
 * centre of its container.
 */
class LightingBar {
    private readonly home: Home;
    private readonly lighting: HomeLighting;
    private readonly document: Document;
    private readonly element: HTMLElement;
    private readonly glyph: SVGElement;
    private readonly time: HTMLInputElement;
    private readonly timeLabel: HTMLOutputElement;
    private readonly date: HTMLInputElement;
    private readonly dateLabel: HTMLOutputElement;
    private readonly button: HTMLButtonElement;
    /** The switch of the even white light ("No shade"). */
    private readonly noShade: HTMLButtonElement;
    private readonly menu: HTMLElement;
    /** The place's button and panel (the owner's request T4-E). */
    private readonly location: LocationPanel;
    private readonly radios: {radio: HTMLInputElement; group: LightingBarModel.Group["name"]}[] = [];
    /** The vegetation group's radios (the home's property, not the lighting's settings) and its new layout button. */
    private readonly vegetationRadios: HTMLInputElement[] = [];
    private newLayout: HTMLButtonElement | null = null;
    /** The detail of the selected window's shadow lines, over the bar. */
    private readonly detail: HTMLElement;
    private detailKey = "";
    /** The selects of the detail by the id of their window, to keep the focus on the one that has it when the detail is built again. */
    private outsideSelects: Record<string, HTMLSelectElement> = {};
    /** The "Trees and bushes" box (ruling GW-1). */
    private woody: HTMLInputElement | null = null;
    private readonly format: Intl.DateTimeFormat;
    private readonly writer: LightingBarModel.FrameWriter;
    private readonly language: string;
    private tracksKey = "";
    private disposed = false;
    /** The camera's time, the current camera or the place changed: the sliders, their labels, the glyph and the tracks follow. */
    private readonly changed = (): void => {
        this.update();
    };
    private readonly settingsChanged = (): void => {
        this.updateNoShade();
        this.updateMenu();
    };
    /** The home's vegetation changed, here or elsewhere (a reopened home): the radios follow it. */
    private readonly vegetationChanged = (): void => {
        this.updateVegetation();
    };
    /** The shadow lines were switched on or off, or computed, or the selection changed: the box and the detail follow. */
    private readonly linesChanged = (): void => {
        this.location.updateSwitch();
        this.updateDetail();
    };
    private readonly selectionListener: SelectionListener = {
        selectionChanged: (): void => {
            this.linesChanged();
        }
    };
    /** A press outside the bar closes the menu or the location panel. */
    private readonly pressed = (ev: Event): void => {
        if (!this.element.contains(ev.target as Node | null)) {
            this.showPopup(null);
        }
    };

    /**
     * Makes the bar of <code>home</code>, lit by <code>lighting</code>, and appends it to <code>container</code> (the 3D view's parent), its labels in the page
     * language <code>language</code> (<code>UserPreferences.getLanguage()</code>).
     */
    public constructor(home: Home, lighting: HomeLighting, container: HTMLElement, language: string) {
        this.home = home;
        this.language = language;
        this.lighting = lighting;
        this.document = container.ownerDocument;
        this.format = LightingBarModel.dateFormat(language);
        this.writer = new LightingBarModel.FrameWriter((time: number): void => {
            LightingBarModel.setTime(this.home, time);
        }, (callback: () => void): number => requestAnimationFrame(callback), (handle: number): void => {
            cancelAnimationFrame(handle);
        });
        const texts = LightingBarModel.textsOf(language);
        const id = "lighting-bar-" + LightingBar.count++;
        this.element = this.create("div", "lighting-bar", null);
        this.glyph = this.makeGlyph();
        this.time = this.makeSlider(id + "-time", "lighting-bar-time", texts.time, LightingBarModel.TIME_MIN, LightingBarModel.TIME_MAX,
            LightingBarModel.TIME_STEP);
        this.timeLabel = this.makeLabel(this.time, "lighting-bar-time-label");
        this.date = this.makeSlider(id + "-date", "lighting-bar-date", texts.date, LightingBarModel.DAY_MIN, 365, LightingBarModel.DAY_STEP);
        this.dateLabel = this.makeLabel(this.date, "lighting-bar-date-label");
        this.location = new LocationPanel(home, this.document, id, language);
        this.location.button.setAttribute("aria-expanded", "false");
        this.element.appendChild(this.location.button);
        this.noShade = this.create("button", "lighting-bar-no-shade", this.element);
        this.noShade.type = "button";
        this.noShade.textContent = texts.noShade;
        this.noShade.setAttribute("title", texts.noShadeTitle);
        this.noShade.addEventListener("click", (): void => {
            this.lighting.setEvenLight(!this.lighting.isEvenLight());
        });
        this.button = this.create("button", "lighting-bar-settings", this.element);
        this.button.type = "button";
        this.button.setAttribute("aria-label", texts.settings);
        this.button.setAttribute("title", texts.settings);
        this.button.setAttribute("aria-haspopup", "true");
        this.button.setAttribute("aria-controls", id + "-menu");
        this.makeGear();
        this.menu = this.makeMenu(id, language);
        this.element.appendChild(this.location.panel);
        this.detail = this.create("div", "lighting-bar-shadow-detail", this.element);
        this.detail.hidden = true;
        this.detail.setAttribute("role", "status");
        this.showPopup(null);

        this.time.addEventListener("input", (): void => {
            this.move(LightingBarModel.withMinutes(this.writer.valueOr(this.home.getCamera().getTime()), Number(this.time.value)));
        });
        this.date.addEventListener("input", (): void => {
            this.move(LightingBarModel.withDay(this.writer.valueOr(this.home.getCamera().getTime()), Number(this.date.value)));
        });
        for (const slider of [this.time, this.date]) {
            slider.addEventListener("change", (): void => {
                this.writer.flush();
                this.home.setModified(true);
            });
        }
        this.button.addEventListener("click", (): void => {
            this.showPopup(this.menu.hidden ? this.menu : null);
        });
        this.location.button.addEventListener("click", (): void => {
            this.showPopup(this.location.panel.hidden ? this.location.panel : null);
        });
        // A key typed in the bar (a field, the zone, a slider, a radio, a button) stays in the bar: the editor's shortcuts listen on the document
        // (HomePane's keydown listener), and Delete or control Z there would change the home, as the furniture catalogue's search field avoids.
        // Only an Escape the bar does not use goes on to the page.
        this.element.addEventListener("keydown", (ev: KeyboardEvent): void => {
            if (ev.key === "Escape") {
                if (this.menu.hidden && this.location.panel.hidden) {
                    return;
                }
                ev.preventDefault();
                const opener = this.menu.hidden ? this.location.button : this.button;
                // Escape cancels: a half-typed place is put back to the compass's before the field loses the focus, whose change would commit it (final review B, 1)
                this.location.update();
                this.showPopup(null);
                opener.focus();
            }
            ev.stopPropagation();
        });

        home.addPropertyChangeListener("CAMERA", this.changed);
        for (const camera of [home.getTopCamera(), home.getObserverCamera()]) {
            camera.addPropertyChangeListener("TIME", this.changed);
        }
        for (const property of HomeLighting.COMPASS_PROPERTIES) {
            home.getCompass().addPropertyChangeListener(property, this.changed);
        }
        lighting.addChangeListener(this.settingsChanged);
        lighting.addChangeListener(this.linesChanged);
        home.addPropertyChangeListener(VegetationLayout.PROPERTY, this.vegetationChanged);
        home.addPropertyChangeListener(ShadowLinesModel.PROPERTY, this.linesChanged);
        home.addSelectionListener(this.selectionListener);
        this.document.addEventListener("pointerdown", this.pressed);
        this.update();
        this.updateNoShade();
        this.updateMenu();
        this.updateVegetation();
        this.updateDetail();
        container.appendChild(this.element);
    }

    /** Returns the bar's element. */
    public getElement(): HTMLElement {
        return this.element;
    }

    /**
     * Sets how the location panel makes a <code>CompassController</code> of the home for each change of the place (the view factory and the undo support are the
     * home controller's), or null: the location button is shown only with one.
     */
    public setCompassControllers(controllers: (() => CompassController) | null): void {
        this.location.setCompassControllers(controllers);
    }

    /** Says how high the 3D view is, in pixels: the location panel scrolls rather than pass its top (the stylesheet reads the custom property). */
    public setViewHeight(height: number): void {
        this.element.style.setProperty("--lighting-bar-view-height", height + "px");
    }

    /** Removes the bar from its container, every listener it added to the home, its cameras, its compass, the lighting and the document, and the frame it asked. */
    public dispose(): void {
        if (!this.disposed) {
            this.disposed = true;
            this.writer.dispose();
            this.home.removePropertyChangeListener("CAMERA", this.changed);
            for (const camera of [this.home.getTopCamera(), this.home.getObserverCamera()]) {
                camera.removePropertyChangeListener("TIME", this.changed);
            }
            for (const property of HomeLighting.COMPASS_PROPERTIES) {
                this.home.getCompass().removePropertyChangeListener(property, this.changed);
            }
            this.lighting.removeChangeListener(this.settingsChanged);
            this.lighting.removeChangeListener(this.linesChanged);
            this.home.removePropertyChangeListener(VegetationLayout.PROPERTY, this.vegetationChanged);
            this.home.removePropertyChangeListener(ShadowLinesModel.PROPERTY, this.linesChanged);
            this.home.removeSelectionListener(this.selectionListener);
            this.document.removeEventListener("pointerdown", this.pressed);
            const parent = this.element.parentNode;
            if (parent != null) {
                parent.removeChild(this.element);
            }
        }
    }

    /** Returns the UTC hours and minutes of the camera's time <code>cameraTime</code> as minutes of the day, 0 to 1439. */
    public static minutesOf(cameraTime: number): number {
        return LightingBarModel.minutesOf(cameraTime);
    }

    /** Returns the UTC day of the year of <code>cameraTime</code>, 1 to 366. */
    public static dayOf(cameraTime: number): number {
        return LightingBarModel.dayOf(cameraTime);
    }

    /** Returns the time of the UTC day of <code>cameraTime</code> at <code>minutes</code>. */
    public static withMinutes(cameraTime: number, minutes: number): number {
        return LightingBarModel.withMinutes(cameraTime, minutes);
    }

    /** Returns the time on the day <code>day</code> of the year of <code>cameraTime</code>, clamped to the year's days; hours and minutes kept. */
    public static withDay(cameraTime: number, day: number): number {
        return LightingBarModel.withDay(cameraTime, day);
    }

    /** A slider moved to <code>time</code>: the labels at once, both cameras at the next frame. */
    private move(time: number): void {
        this.showTime(time);
        this.writer.set(time);
    }

    /** Shows the current camera's time on the sliders, their labels, the glyph and the tracks. */
    private update(): void {
        const time = this.home.getCamera().getTime();
        this.time.value = String(LightingBarModel.minutesOf(time));
        this.date.max = String(LightingBarModel.daysInYear(time));
        this.date.value = String(LightingBarModel.dayOf(time));
        this.showTime(time);
        const compass = this.home.getCompass();
        this.location.updateSun();
        this.glyph.setAttribute("class", "lighting-bar-glyph " + LightingBarModel.glyphOf(compass, time));
        const key = LightingBarModel.withMinutes(time, 0) + "," + compass.getLatitude() + "," + compass.getLongitude() + "," + compass.getTimeZone() + "," + compass.getNorthDirection();
        if (key !== this.tracksKey) {
            this.tracksKey = key;
            this.time.style.setProperty("--lighting-bar-track", LightingBarModel.timeGradient(compass, time));
            this.date.style.setProperty("--lighting-bar-track", LightingBarModel.dateGradient(compass.getLatitude()));
            this.location.update();
        }
    }

    /** Shows <code>time</code> in the labels and to screen readers. */
    private showTime(time: number): void {
        const clock = LightingBarModel.timeLabel(LightingBarModel.minutesOf(time));
        const day = this.format.format(new Date(time));
        this.timeLabel.textContent = clock;
        this.time.setAttribute("aria-valuetext", clock);
        this.dateLabel.textContent = day;
        this.date.setAttribute("aria-valuetext", day);
    }

    /** Shows whether the even light is on. */
    private updateNoShade(): void {
        this.noShade.setAttribute("aria-pressed", String(this.lighting.isEvenLight()));
    }

    /** Checks the radios of the lighting's settings. */
    private updateMenu(): void {
        const settings = this.lighting.getSettings();
        for (const entry of this.radios) {
            entry.radio.checked = settings[entry.group] === entry.radio.value;
        }
    }

    /** Checks the vegetation radio of the home's density and the Trees and bushes box of its setting; the new layout button and the box wait for a density other than None. */
    private updateVegetation(): void {
        const setting = VegetationLayout.read(this.home);
        for (const radio of this.vegetationRadios) {
            radio.checked = radio.value === setting.density;
        }
        if (this.newLayout != null) {
            this.newLayout.disabled = setting.density === "off";
        }
        if (this.woody != null) {
            this.woody.checked = setting.woody;
            this.woody.disabled = setting.density === "off";
        }
    }

    /**
     * Gives the home the density <code>density</code> and keeps its seed (a home with none gets one), as a change of the home that the user can save, not undoable (the
     * vegetation design, section 2).
     */
    private setVegetation(density: VegetationLayout.Density, newSeed: boolean, woody: boolean): void {
        const setting = VegetationLayout.read(this.home);
        const seed = newSeed || (setting.seed == null && density !== "off") ? VegetationLayout.newSeed(Math.random) : setting.seed;
        VegetationLayout.write(this.home, {density: density, seed: seed, woody: woody});
        this.home.setModified(true);
    }

    /**
     * Shows the lines of the selected window, or hides the detail: the sun's elevation and azimuth at each solstice noon, the wall's profile angle and the share in shade, and
     * what the lines ignore. Nothing is written while the text is the one shown.
     */
    private updateDetail(): void {
        const lines = this.lighting.getShadowLines();
        const selected = this.home.getSelectedItems();
        const blocks: ShadowLines.WindowResult[] = [];
        if (lines != null && selected.length === 1 && this.menu.hidden && this.location.panel.hidden) {
            // the piece itself, or every window of the selected group
            for (const entry of lines.getResults()) {
                if (entry.piece === selected[0] || ShadowLines.contains(selected[0], entry.piece)) {
                    blocks.push(entry);
                }
            }
        }
        const texts = ShadowLinesModel.textsOf(this.language);
        const choices = blocks.map((result: ShadowLines.WindowResult): string => {
            const chosen = ShadowLinesModel.outsideOf(this.home, result.piece.getId());
            return chosen != null ? chosen : "auto";
        });
        const key = blocks.map((result: ShadowLines.WindowResult, i: number): string => result.piece.getId() + "|" + choices[i] + "|" + result.notes.concat(result.seasons.map((season: ShadowLines.SeasonResult): string =>
            season.detail)).join("\n")).join("\n--\n");
        if (key !== this.detailKey) {
            this.detailKey = key;
            const focused = Object.keys(this.outsideSelects).filter((id: string): boolean => this.document.activeElement === this.outsideSelects[id])[0];
            this.outsideSelects = {};
            while (this.detail.firstChild != null) {
                this.detail.removeChild(this.detail.firstChild);
            }
            blocks.forEach((result: ShadowLines.WindowResult, i: number): void => {
                if (blocks.length > 1) {
                    this.create("div", "lighting-bar-shadow-line lighting-bar-shadow-title", this.detail).textContent = result.piece.getName() + " " + (i + 1);
                }
                for (const line of result.notes.concat(result.seasons.map((season: ShadowLines.SeasonResult): string => season.detail))) {
                    this.create("div", "lighting-bar-shadow-line", this.detail).textContent = line;
                }
                if (result.frame != null) {
                    this.chooseOutside(result.piece, choices[i], texts);
                }
            });
            if (blocks.length > 0) {
                this.create("div", "lighting-bar-shadow-line", this.detail).textContent = texts.note;
            }
            if (focused !== undefined && this.outsideSelects[focused] !== undefined) {
                this.outsideSelects[focused].focus();
            }
        }
        this.detail.hidden = blocks.length === 0;
    }

    /** Adds the choice "Outside is: auto / front of the piece / back of the piece" of the window <code>piece</code> to the detail, <code>current</code> selected. */
    private chooseOutside(piece: HomeDoorOrWindow, current: string, texts: ShadowLinesModel.Texts): void {
        const row = this.create("label", "lighting-bar-shadow-line lighting-bar-shadow-outside", this.detail);
        this.create("span", "lighting-bar-shadow-outside-label", row).textContent = texts.outsideLabel + " ";
        const select = this.create("select", "lighting-bar-select lighting-bar-shadow-outside-select", row);
        for (const [value, text] of [["auto", texts.auto], ["front", texts.frontWord], ["back", texts.backWord]]) {
            const option = this.create("option", "", select);
            option.value = value;
            option.textContent = text;
        }
        select.value = current;
        this.outsideSelects[piece.getId()] = select;
        select.addEventListener("change", (): void => {
            ShadowLinesModel.setOutside(this.home, piece.getId(), select.value === "front" || select.value === "back" ? select.value : null);
        });
    }

    /** Shows <code>popup</code>, the menu or the location panel, and hides the other; null hides both. */
    private showPopup(popup: HTMLElement | null): void {
        this.menu.hidden = popup !== this.menu;
        this.button.setAttribute("aria-expanded", String(popup === this.menu));
        this.location.panel.hidden = popup !== this.location.panel;
        this.location.button.setAttribute("aria-expanded", String(popup === this.location.panel));
        this.updateDetail();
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

    private makeSlider(id: string, className: string, label: string, min: number, max: number, step: number): HTMLInputElement {
        const slider = this.create("input", "lighting-bar-slider " + className, this.element);
        slider.type = "range";
        slider.id = id;
        slider.min = String(min);
        slider.max = String(max);
        slider.step = String(step);
        slider.setAttribute("aria-label", label);
        return slider;
    }

    private makeLabel(slider: HTMLInputElement, className: string): HTMLOutputElement {
        const label = this.create("output", "lighting-bar-label " + className, this.element);
        label.setAttribute("for", slider.id);
        label.setAttribute("aria-hidden", "true");
        return label;
    }

    /** The glyph: the sun (a disc and its rays) and the moon (a crescent), the stylesheet showing the one its class names. */
    private makeGlyph(): SVGElement {
        const glyph = this.svg("svg", {"viewBox": "0 0 24 24", "aria-hidden": "true"}, this.element);
        const day = this.svg("g", {"class": "lighting-bar-sun"}, glyph);
        this.svg("circle", {"cx": "12", "cy": "12", "r": "4.6"}, day);
        this.svg("path", {"d": "M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1"}, day);
        this.svg("path", {"class": "lighting-bar-moon", "d": "M14.6 3.2a8.8 8.8 0 1 0 6.2 13.6 7.2 7.2 0 0 1-6.2-13.6z"}, glyph);
        return glyph;
    }

    /** The settings button's gear: a toothed ring (a dashed circle) around a hole. */
    private makeGear(): SVGElement {
        const gear = this.svg("svg", {"viewBox": "0 0 24 24", "aria-hidden": "true"}, this.button);
        this.svg("circle", {"class": "lighting-bar-gear-teeth", "cx": "12", "cy": "12", "r": "8"}, gear);
        this.svg("circle", {"class": "lighting-bar-gear-ring", "cx": "12", "cy": "12", "r": "5.2"}, gear);
        return gear;
    }

    /** Returns a new SVG element <code>tag</code> with <code>attributes</code>, appended to <code>parent</code>. */
    private svg(tag: string, attributes: Record<string, string>, parent: Element): SVGElement {
        const element = this.document.createElementNS(LightingBar.SVG, tag);
        for (const name in attributes) {
            element.setAttribute(name, attributes[name]);
        }
        parent.appendChild(element);
        return element;
    }

    /** The vegetation group: the four densities, whose choice writes the home's property, and the button that gives the home a new seed. */
    private makeVegetationGroup(menu: HTMLElement, id: string, language: string): void {
        const vegetation = LightingBarModel.vegetationMenuOf(language);
        const fieldset = this.create("fieldset", "lighting-bar-group lighting-bar-vegetation", menu);
        this.create("legend", "lighting-bar-legend", fieldset).textContent = vegetation.label;
        for (const option of vegetation.options) {
            const label = this.create("label", "lighting-bar-option", fieldset);
            const radio = this.create("input", "lighting-bar-radio", label);
            radio.type = "radio";
            radio.name = id + "-vegetation";
            radio.value = option.value;
            radio.addEventListener("change", (): void => {
                this.setVegetation(option.value, false, VegetationLayout.read(this.home).woody);
            });
            this.vegetationRadios.push(radio);
            this.create("span", "lighting-bar-option-text", label).textContent = option.label;
        }
        const woodyLabel = this.create("label", "lighting-bar-option", fieldset);
        const woody = this.create("input", "lighting-bar-check lighting-bar-woody", woodyLabel);
        woody.type = "checkbox";
        woody.addEventListener("change", (): void => {
            this.setVegetation(VegetationLayout.read(this.home).density, false, woody.checked);
        });
        this.woody = woody;
        this.create("span", "lighting-bar-option-text", woodyLabel).textContent = vegetation.woody;
        const button = this.create("button", "lighting-bar-new-layout", fieldset);
        button.type = "button";
        button.textContent = vegetation.newLayout;
        button.addEventListener("click", (): void => {
            const setting = VegetationLayout.read(this.home);
            this.setVegetation(setting.density, true, setting.woody);
        });
        this.newLayout = button;
    }

    /** The menu: one fieldset per setting, its legend, a labelled radio per option, each choice given to the lighting. */
    private makeMenu(id: string, language: string): HTMLElement {
        const menu = this.create("div", "lighting-bar-menu", this.element);
        menu.id = id + "-menu";
        menu.setAttribute("role", "group");
        menu.setAttribute("aria-label", LightingBarModel.textsOf(language).settings);
        for (const group of LightingBarModel.menuOf(language)) {
            const fieldset = this.create("fieldset", "lighting-bar-group", menu);
            this.create("legend", "lighting-bar-legend", fieldset).textContent = group.label;
            for (const option of group.options) {
                const label = this.create("label", "lighting-bar-option", fieldset);
                const radio = this.create("input", "lighting-bar-radio", label);
                radio.type = "radio";
                radio.name = id + "-" + group.name;
                radio.value = option.value;
                radio.addEventListener("change", (): void => {
                    this.lighting.applySettings(LightingBarModel.choose(this.lighting.getSettings(), group.name, option.value));
                });
                this.radios.push({radio: radio, group: group.name});
                this.create("span", "lighting-bar-option-text", label).textContent = option.label;
            }
        }
        this.makeVegetationGroup(menu, id, language);
        return menu;
    }
}

namespace LightingBar {
    /** The bars made so far: each one names its sliders and radio groups apart. */
    export let count = 0;
    /** The namespace of the glyphs' elements. */
    export const SVG = "http://www.w3.org/2000/svg";
}
