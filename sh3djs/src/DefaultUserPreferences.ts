/*
 * Converted from Sweet Home 3D JS 7.5.2's UserPreferences.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * UserPreferences.js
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
 * Default user preferences: the values the page starts with, and the catalogues it ships. Nothing can be written or kept in a library:
 * <code>RecordedUserPreferences</code> reads the values it stores over these.
 * Adapted from DefaultUserPreferences.java
 * @author Emmanuel Puybaret
 */
class DefaultUserPreferences extends UserPreferences {
    /**
     * Creates default user preferences.
     * @param readCatalogs if <code>false</code> the furniture and textures catalogues are empty
     * @param userLanguage the language of the user: inches and the wall sizes of the United States for <code>en_US</code>, centimeters for any other,
     *            the default locale, as the base constructor sets it, when omitted
     */
    public constructor(readCatalogs: boolean = true, userLanguage?: string | null) {
        super();
        // The default locale is read once the base constructor has set it from the language (DefaultUserPreferences.java:63-66)
        const language = userLanguage === undefined ? Locales.getDefault() : userLanguage;
        // Build default patterns catalog
        const patterns: TextureImage[] = [];
        patterns.push(new DefaultPatternTexture("foreground"));
        patterns.push(new DefaultPatternTexture("reversedHatchUp"));
        patterns.push(new DefaultPatternTexture("reversedHatchDown"));
        patterns.push(new DefaultPatternTexture("reversedCrossHatch"));
        patterns.push(new DefaultPatternTexture("background"));
        patterns.push(new DefaultPatternTexture("hatchUp"));
        patterns.push(new DefaultPatternTexture("hatchDown"));
        patterns.push(new DefaultPatternTexture("crossHatch"));
        const patternsCatalog = new PatternsCatalog(patterns);
        this.setPatternsCatalog(patternsCatalog);
        this.setFurnitureCatalog(readCatalogs ? new DefaultFurnitureCatalog(this) : new FurnitureCatalog());
        this.setTexturesCatalog(readCatalogs ? new DefaultTexturesCatalog(this) : new TexturesCatalog());
        if (language === "en_US") {
            this.setUnit(LengthUnit.INCH);
            this.setNewWallThickness(7.62);
            this.setNewWallHeight(243.84);
            this.setNewWallBaseboardThickness(0.9525);
            this.setNewWallBaseboardHeight(6.35);
        } else {
            this.setUnit(LengthUnit.CENTIMETER);
            this.setNewWallThickness(7.5);
            this.setNewWallHeight(250);
            this.setNewWallBaseboardThickness(1);
            this.setNewWallBaseboardHeight(7);
        }
        this.setNewFloorThickness(12);
        this.setNavigationPanelVisible(false);
        this.setWallPattern(patternsCatalog.getPattern("hatchUp"));
        this.setNewWallPattern(this.getWallPattern());
        this.setAerialViewCenteredOnSelectionEnabled(true);
        this.setAutoSaveDelayForRecovery(60000);
    }

    /**
     * Does nothing: the page uses these preferences as its live ones when it has no configuration, and writes them after each change
     * (ruling P4-T4-8; Java throws an UnsupportedOperationException here, but never uses this class as live preferences).
     */
    public write(): void {
        // Nothing to write
    }

    public addLanguageLibrary(languageLibraryLocation: string | null): void {
        throw new UnsupportedOperationError("Default user preferences can't manage language libraries");
    }

    public languageLibraryExists(languageLibraryLocation: string | null): boolean {
        throw new UnsupportedOperationError("Default user preferences can't manage language libraries");
    }

    /**
     * Does nothing: the import of a furniture library is an action of the page, which these preferences cannot keep (ruling P4-T4-8).
     */
    public addFurnitureLibrary(furnitureLibraryLocation: string | null): void {
        // Nothing to import
    }

    /**
     * Returns <code>false</code>: these preferences hold no library (ruling P4-T4-8).
     */
    public furnitureLibraryExists(furnitureLibraryLocation: string | null): boolean {
        return false;
    }

    /**
     * Does nothing: the import of a textures library is an action of the page, which these preferences cannot keep (ruling P4-T4-8).
     */
    public addTexturesLibrary(texturesLibraryLocation: string | null): void {
        // Nothing to import
    }

    /**
     * Returns <code>false</code>: these preferences hold no library (ruling P4-T4-8).
     */
    public texturesLibraryExists(texturesLibraryLocation: string | null): boolean {
        return false;
    }

    public getLibraries(): Library[] {
        throw new UnsupportedOperationError();
    }
}
