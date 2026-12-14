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
     *            the default locale when omitted
     */
    public constructor(readCatalogs: boolean = true, userLanguage: string | null = Locales.getDefault()) {
        super();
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
        if (userLanguage === "en_US") {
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
     * Throws an UnsupportedOperationError: default user preferences can't be written.
     */
    public write(): void {
        throw new UnsupportedOperationError("Default user preferences can't be written");
    }

    public addLanguageLibrary(languageLibraryLocation: string | null): void {
        throw new UnsupportedOperationError("Default user preferences can't manage language libraries");
    }

    public languageLibraryExists(languageLibraryLocation: string | null): boolean {
        throw new UnsupportedOperationError("Default user preferences can't manage language libraries");
    }

    public addFurnitureLibrary(furnitureLibraryLocation: string | null): void {
        throw new UnsupportedOperationError("Default user preferences can't manage furniture libraries");
    }

    public furnitureLibraryExists(furnitureLibraryLocation: string | null): boolean {
        throw new UnsupportedOperationError("Default user preferences can't manage furniture libraries");
    }

    public addTexturesLibrary(texturesLibraryLocation: string | null): void {
        throw new UnsupportedOperationError("Default user preferences can't manage textures libraries");
    }

    public texturesLibraryExists(texturesLibraryLocation: string | null): boolean {
        throw new UnsupportedOperationError("Default user preferences can't manage textures libraries");
    }

    public getLibraries(): Library[] {
        throw new UnsupportedOperationError();
    }
}
