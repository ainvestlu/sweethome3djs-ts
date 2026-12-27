/*
 * Converted from Sweet Home 3D JS 7.5.2's HomeComponent3D.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomeComponent3D.js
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
 * What stands around the home in the 3D view: the sky, the ground and the lights, which follow the settings of the home.
 */
class View3DLandscape {
    private static readonly DIVISION_COUNT: number = 48;
    private static readonly BACKGROUND_PROPERTIES: string[] = ["SKY_COLOR", "SKY_TEXTURE", "GROUND_COLOR", "GROUND_TEXTURE"];
    private static readonly GROUND_PROPERTIES: string[] = ["GROUND_COLOR", "BACKGROUND_IMAGE_VISIBLE_ON_GROUND_3D", "GROUND_TEXTURE"];

    private readonly home: Home;
    private readonly skyAppearance: Appearance3D = new Appearance3D();
    private readonly horizonAppearance: Appearance3D = new Appearance3D();
    /** The lights the colour of the home's light changes, with their own colour. */
    private readonly directionalLights: { light: DirectionalLight3D; color: number }[] = [
        View3DLandscape.directionalLight(0.9, 1.5, -0.8, -1),
        View3DLandscape.directionalLight(0.9, -1.5, -0.8, -1),
        View3DLandscape.directionalLight(0.9, 0, -0.8, 1),
        View3DLandscape.directionalLight(0.7, 0, 1, 0)
    ];
    /** The background: it is the first in the scene, to ensure home structure will be loaded first if it exists. */
    public readonly background: Background3D;
    public readonly ground: Group3D;
    public readonly lights: Light3D[];
    /** The ground of the home, <code>null</code> when a structure stands in for it. */
    private readonly ground3D: Ground3D | null;
    private groundUpdatePending: boolean = false;

    public constructor(home: Home) {
        this.home = home;
        this.background = this.createBackground();
        const structure = View3DLandscape.structureOf(home);
        if (structure != null) {
            this.ground3D = null;
            this.ground = View3DLandscape.createStructure(structure);
        } else {
            // Limit ground area to 1 km x 1 km to avoid bad effects with a larger area
            this.ground3D = new Ground3D(home, -0.5E5, -0.5E5, 1E5, 1E5, false);
            const translation = mat4.create();
            mat4.translate(translation, translation, vec3.fromValues(0, -0.2, 0));
            this.ground = new TransformGroup3D(translation);
            this.ground.addChild(this.ground3D);
        }
        this.lights = [];
        for (const directional of this.directionalLights) {
            this.lights.push(directional.light);
        }
        this.lights.push(new AmbientLight3D(vec3.fromValues(0.2, 0.2, 0.2)));
        this.updateLightColors();

        const environment = home.getEnvironment();
        for (const property of View3DLandscape.BACKGROUND_PROPERTIES) {
            environment.addPropertyChangeListener(property, this.updateBackground);
        }
        for (const property of View3DLandscape.GROUND_PROPERTIES) {
            environment.addPropertyChangeListener(property, this.updateGround);
        }
        environment.addPropertyChangeListener("LIGHT_COLOR", this.updateLightColors);
        home.addPropertyChangeListener("BACKGROUND_IMAGE", this.updateGround);
        home.addPropertyChangeListener("CAMERA", this.cameraReplaced);
        home.getCamera().addPropertyChangeListener(this.cameraChanged);
    }

    public dispose(): void {
        const environment = this.home.getEnvironment();
        for (const property of View3DLandscape.BACKGROUND_PROPERTIES) {
            environment.removePropertyChangeListener(property, this.updateBackground);
        }
        for (const property of View3DLandscape.GROUND_PROPERTIES) {
            environment.removePropertyChangeListener(property, this.updateGround);
        }
        environment.removePropertyChangeListener("LIGHT_COLOR", this.updateLightColors);
        this.home.removePropertyChangeListener("BACKGROUND_IMAGE", this.updateGround);
        this.home.removePropertyChangeListener("CAMERA", this.cameraReplaced);
        this.home.getCamera().removePropertyChangeListener(this.cameraChanged);
    }

    /** Returns the model that stands in for the ground of <code>home</code>, <code>null</code> for a home without one. */
    public static structureOf(home: HomeXMLHandler.HomeWithStructure): URLContent | null {
        return home.structure instanceof URLContent ? home.structure : null;
    }

    private static createStructure(structure: URLContent): Group3D {
        const group = new BranchGroup3D();
        group.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
        ModelManager.getInstance().loadModel(structure, false, {
            modelUpdated: (structureNode) => group.addChild(structureNode),
            modelError: () => {
                // Display a large red box at ground level
                const boxAppearance = new Appearance3D();
                boxAppearance.setDiffuseColor(vec3.fromValues(1, 0, 0));
                group.addChild(new Box3D(1E7, 0, 1E7, boxAppearance));
            }
        });
        return group;
    }

    private createBackground(): Background3D {
        const topHalfSphere = new Shape3D(View3DLandscape.createHalfSphereGeometry(true), this.skyAppearance);
        // the sky the realistic sky of the lighting hides
        topHalfSphere.setName(ThreeScene.SKY_NAME);
        const group = new BranchGroup3D();
        group.addChild(topHalfSphere);
        group.addChild(new Shape3D(View3DLandscape.createHalfSphereGeometry(false)));
        // Add a plane at ground level to complete landscape at the horizon when camera is above horizon
        group.addChild(new Shape3D(new IndexedTriangleArray3D(
            [vec3.fromValues(-1, -0.01, -1), vec3.fromValues(-1, -0.01, 1), vec3.fromValues(1, -0.01, 1), vec3.fromValues(1, -0.01, -1)], [0, 1, 2, 0, 2, 3],
            [], [], [vec3.fromValues(0, 1, 0)], [0, 0, 0, 0, 0, 0]), this.horizonAppearance));
        this.updateBackground();
        this.updateHorizonVisibility();
        // No need of different lights for background because scene lights will have an effect on background too
        return new Background3D(group);
    }

    /**
     * Returns a half sphere oriented inward and with texture ordinates that spread along an hemisphere.
     * @param top  if true returns an upper geometry
     */
    private static createHalfSphereGeometry(top: boolean): IndexedTriangleArray3D {
        const divisionCount = View3DLandscape.DIVISION_COUNT;
        const coords: Float32Array[] = [];
        const coordIndices: number[] = [];
        const textureCoords: Float32Array[] = [];
        const rowCount = divisionCount / 4;
        for (let i = 0; i < divisionCount; i++) {
            const alpha = i * 2 * Math.PI / divisionCount;
            const nextAlpha = (i + 1) * 2 * Math.PI / divisionCount;
            for (let j = 0; j < rowCount; j++) {
                const beta = 2 * j * Math.PI / divisionCount;
                const nextBeta = 2 * (j + 1) * Math.PI / divisionCount * (top ? 1 : -1);
                const cosBeta = Math.cos(beta);
                const cosNextBeta = Math.cos(nextBeta);
                // Correct the bottom of the hemisphere to avoid seeing a bottom hemisphere at the horizon
                const y = j !== 0 ? Math.sin(beta) * (top ? 1 : -1) : -0.01;
                const nextY = Math.sin(nextBeta);
                const k = coords.length;
                coords.push(vec3.fromValues(Math.cos(alpha) * cosBeta, y, Math.sin(alpha) * cosBeta),
                    vec3.fromValues(Math.cos(nextAlpha) * cosBeta, y, Math.sin(nextAlpha) * cosBeta),
                    vec3.fromValues(Math.cos(nextAlpha) * cosNextBeta, nextY, Math.sin(nextAlpha) * cosNextBeta),
                    vec3.fromValues(Math.cos(alpha) * cosNextBeta, nextY, Math.sin(alpha) * cosNextBeta));
                if (top) {
                    coordIndices.push(k, k + 1, k + 2, k, k + 2, k + 3);
                    textureCoords.push(vec2.fromValues(i / divisionCount, j / rowCount), vec2.fromValues((i + 1) / divisionCount, j / rowCount),
                        vec2.fromValues((i + 1) / divisionCount, (j + 1) / rowCount), vec2.fromValues(i / divisionCount, (j + 1) / rowCount));
                } else {
                    coordIndices.push(k, k + 2, k + 1, k, k + 3, k + 2);
                }
            }
        }
        return new IndexedTriangleArray3D(coords, coordIndices, textureCoords, coordIndices, [], []);
    }

    /** Updates the colours and the textures of the sky and of the ground at the horizon. A texture loaded after another choice is not shown (item 107). */
    private readonly updateBackground = (): void => {
        const environment = this.home.getEnvironment();
        this.skyAppearance.setDiffuseColor(View3DLandscape.colorOf(environment.getSkyColor()));
        const skyTexture = environment.getSkyTexture();
        if (skyTexture != null) {
            const transform = mat3.create();
            mat3.fromTranslation(transform, vec2.fromValues(-skyTexture.getXOffset(), 0));
            Object3DBranch.requestTexture(this.skyAppearance, skyTexture.getImage(), false, (textureImage, current) => {
                if (current) {
                    this.skyAppearance.setTextureImage(textureImage);
                    this.skyAppearance.setTextureTransform(transform);
                }
            });
        } else {
            Object3DBranch.cancelTextureRequest(this.skyAppearance);
            this.skyAppearance.setTextureImage(null);
        }

        const groundColor = View3DLandscape.colorOf(environment.getGroundColor());
        this.horizonAppearance.setDiffuseColor(groundColor);
        this.horizonAppearance.setAmbientColor(groundColor);
        const groundTexture = environment.getGroundTexture();
        if (groundTexture != null) {
            Object3DBranch.requestTexture(this.horizonAppearance, groundTexture.getImage(), false, (textureImage, current) => {
                if (current) {
                    // Display texture very small to get an average color at the horizon
                    this.horizonAppearance.setTextureImage(textureImage);
                    this.horizonAppearance.setTextureCoordinatesGeneration({planeS: vec4.fromValues(1E5, 0, 0, 0), planeT: vec4.fromValues(0, 0, 1E5, 0)});
                }
            });
        } else {
            Object3DBranch.cancelTextureRequest(this.horizonAppearance);
            this.horizonAppearance.setTextureImage(null);
        }
    };

    private readonly cameraReplaced = (ev: PropertyChangeEvent): void => {
        // Move listener to the new camera
        (ev.getOldValue() as Camera).removePropertyChangeListener(this.cameraChanged);
        this.home.getCamera().addPropertyChangeListener(this.cameraChanged);
        this.updateHorizonVisibility();
    };

    private readonly cameraChanged = (ev: PropertyChangeEvent): void => {
        if (ev.getPropertyName() === "Z") {
            this.updateHorizonVisibility();
        }
    };

    /** Makes the ground at the horizon invisible if camera is below the ground. */
    private updateHorizonVisibility(): void {
        this.horizonAppearance.setVisible(this.home.getCamera().getZ() >= 0);
    }

    /** Updates the ground later, once for all the changes made until then. */
    public readonly updateGround = (): void => {
        const ground3D = this.ground3D;
        if (ground3D != null && !this.groundUpdatePending) {
            this.groundUpdatePending = true;
            window.setTimeout(() => {
                ground3D.update();
                this.groundUpdatePending = false;
            }, 0);
        }
    };

    private static directionalLight(color: number, x: number, y: number, z: number): { light: DirectionalLight3D; color: number } {
        return {light: new DirectionalLight3D(vec3.fromValues(color, color, color), vec3.fromValues(x, y, z)), color: Math.fround(color)};
    }

    private readonly updateLightColors = (): void => {
        const lightColor = View3DLandscape.colorOf(this.home.getEnvironment().getLightColor());
        for (const {light, color} of this.directionalLights) {
            light.setColor(vec3.fromValues(lightColor[0] * color, lightColor[1] * color, lightColor[2] * color));
        }
    };

    private static colorOf(rgb: number): Float32Array {
        return vec3.fromValues(((rgb >>> 16) & 0xFF) / 255, ((rgb >>> 8) & 0xFF) / 255, (rgb & 0xFF) / 255);
    }
}
