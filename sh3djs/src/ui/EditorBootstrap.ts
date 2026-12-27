/*
 * EditorBootstrap.ts
 *
 * Written for sweethome3djs-ts (2026-12-27, docs/superpowers/plans/2026-12-27-page-code-wave-plan-7.md, step 6, no Java original): the start of the page, which was the script of
 * page/main.js and, before it, an inline script of upstream's index.html. Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's notice, for the Sweet Home 3D code this file comes from:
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
 * Starts the page: reads the application's configuration from the <code>&lt;script type="application/json" id="editor-config"&gt;</code> element, which the browser does not
 * execute, and opens the first home. Its "mode" is "backend" (the editor of one design of a backend: the "backend" settings of the design are in the block the backend serves) or
 * "local-file" (no backend: Open and Save as work on files). Its optional "furnitureCatalogs" lists more furniture catalogues (paths from the page's folder), loaded after the
 * default one and the garden catalogue (so the trees, shrubs and plants they carry under those categories are the only copy of their ids); the natural ground textures come
 * after the default textures (the lighting design, section 10). Its optional "language" ("es", "pt_BR") is the one the editor starts in, before the browser's; a person's own choice in the
 * preferences comes first.
 */
namespace EditorBootstrap {
    /** Starts the page and returns its application. A missing or bad configuration stops it, naming what is wrong. */
    export function start(): SweetHome3DJSApplication {
        const element = document.getElementById("editor-config");
        if (element == null) {
            throw new IllegalStateError("editor-config is missing");
        }
        const editorConfig: unknown = JSON.parse(String(element.textContent));
        const configuration = configurationOf(editorConfig, document.baseURI, window.location.href);
        if (configuration.language !== undefined) {
            Locales.setDefault(configuration.language);
        }
        const application = new SweetHome3DJSApplication(configuration);
        const backend = application.getBackend();
        if (backend == null) {
            setTimeout((): void => application.addHome(application.createHome()));
        } else {
            keepLock(backend.session);
            setTimeout((): void => application.openDesign());
        }
        return application;
    }

    /** Real input (a person's pointer, wheel or key, never a script's) keeps the edit lock; a page that is left lets it go. */
    function keepLock(session: BackendSession): void {
        for (const type of ["pointerdown", "wheel", "keydown"]) {
            document.addEventListener(type, (ev: Event): void => {
                if (ev.isTrusted) {
                    session.noteInput();
                }
            }, true);
        }
        window.addEventListener("pagehide", (): void => session.stop());
    }

    /**
     * Returns the configuration of the application.
     * @param baseURI the document's base: the page's files are beside it, or where its <code>&lt;base&gt;</code> says when a host serves the page at an address of its own
     * @param pageUrl the page's own address, which the backend's URLs are relative to
     */
    export function configurationOf(editorConfig: unknown, baseURI: string, pageUrl: string): SweetHome3DJSApplication.Configuration {
        if (!isRecord(editorConfig)) {
            throw new IllegalArgumentError("editor-config is not an object");
        }
        const mode = editorConfig.mode;
        if (mode !== "backend" && mode !== "local-file") {
            throw new IllegalArgumentError("editor-config: unknown mode " + String(mode));
        }
        const urlBase = baseURI.substring(0, baseURI.lastIndexOf("/") + 1);
        const configuration: SweetHome3DJSApplication.Configuration = {
            furnitureCatalogURLs: ["lib/resources/DefaultFurnitureCatalog.json", "lib/resources/GardenCatalog.json"].concat(catalogsOf("furnitureCatalogs", editorConfig.furnitureCatalogs))
                .map((path: string): string => urlBase + path),
            furnitureResourcesURLBase: urlBase,
            texturesCatalogURLs: [urlBase + "lib/resources/DefaultTexturesCatalog.json", urlBase + "lib/resources/NaturalTexturesCatalog.json",
                urlBase + "lib/resources/MaterialTexturesCatalog.json"].concat(catalogsOf("textureCatalogs", editorConfig.textureCatalogs).map((path: string): string => urlBase + path)),
            texturesResourcesURLBase: urlBase,
            writeHomeWithWorker: true,
            compressionLevel: 5
        };
        const language = editorConfig.language;
        if (language !== undefined) {
            if (typeof language !== "string" || !/^[a-z]{2}(_[A-Z]{2})?$/.test(language)) {
                throw new IllegalArgumentError("editor-config: unknown language " + String(language));
            }
            configuration.language = language;
        }
        if (mode === "local-file") {
            configuration.includeAllContent = true;
        } else {
            configuration.backend = BackendSettings.read(editorConfig.backend, pageUrl);
            configuration.autoRecovery = true;
        }
        return configuration;
    }

    function isRecord(value: unknown): value is {[key: string]: unknown} {
        return typeof value === "object" && value != null && !Array.isArray(value);
    }

    /** The paths of the catalogues a configuration adds, none when it names none. */
    function catalogsOf(member: string, value: unknown): string[] {
        if (value === undefined) {
            return [];
        }
        if (!Array.isArray(value)) {
            throw new IllegalArgumentError("editor-config: " + member + " is not a list");
        }
        return value.map((path: unknown): string => {
            if (typeof path !== "string") {
                throw new IllegalArgumentError("editor-config: " + member + " holds " + String(path));
            }
            return path;
        });
    }
}
