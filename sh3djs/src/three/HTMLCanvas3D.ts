/*
 * Converted from Sweet Home 3D JS 7.5.2's HTMLCanvas3D.js (its WebGL 1 shader and its own drawing replaced), modified for sweethome3djs-ts (docs/FORK.md);
 * upstream's header follows.
 *
 * HTMLCanvas3D.js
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
 * Creates a canvas 3D bound to HTML canvas with the given id, which draws the scene with Three.js on WebGL 2 (the scene graph as Three.js objects is
 * {@link ThreeScene}'s, the materials {@link ThreeMaterials}', the textures {@link ThreeTextures}'). The cameras of the two passes (the background, then the scene)
 * get the matrices of the base's drawing as they are (HTMLCanvas3D.js at 841d2e0e, 1050-1110, 1396-1410), the pick is one draw of flat colours, kept until the view changes.
 * @param canvasId  the value of the id attribute of the canvas bound to this component or the canvas itself
 * @param offscreen  <code>true</code> if the canvas is never shown: nothing is drawn until an image is asked for
 * @author Emmanuel Puybaret
 */
class HTMLCanvas3D {
    public static readonly PARALLEL_PROJECTION: number = 0;
    public static readonly PERSPECTIVE_PROJECTION: number = 1;

    private readonly canvas: HTMLCanvasElement;
    private readonly offscreen: boolean;
    private readonly gl: WebGL2RenderingContext;
    /** Three.js's renderer: made with the view, and again by the first use after a {@link #clear()}, which leaves none (a cleared view that nobody uses keeps no graphics objects). */
    private rendererMade: HTMLCanvas3D.Renderer | null;
    private readonly textures: ThreeTextures;
    private readonly materials: ThreeMaterials;
    private readonly threeScene: ThreeScene;
    private readonly camera: ThreeTypes.PerspectiveCamera;
    private scene: Node3D | null = null;
    private fieldOfView: number = Math.PI * 45 / 180;
    private frontClipDistance = 0.1;
    private backClipDistance = 100;
    private projectionPolicy: number = HTMLCanvas3D.PERSPECTIVE_PROJECTION;
    private viewPlatformTransform: Float32Array = mat4.create();
    private viewportWidth = -1;
    private viewportHeight = -1;
    /** The device pixels the canvas has for a CSS pixel (the renderer's pixel ratio): the screen's up to 2 for a canvas on the page, 1 for one that has no size there (its own size is the one asked for). */
    private pixelRatio = 1;
    /** Whether the canvas has a size on the page: the ratio of a canvas that has none stays 1. */
    private shown = false;
    /** The media query on the screen's resolution that tells the window moved to another screen, while the view listens. */
    private resolution: MediaQueryList | null = null;
    private canvasNeededRepaint = false;
    private listening = false;
    private zOrders: Record<number, number> = {};
    private flats: Record<string, ThreeTypes.ShaderMaterial> = {};
    /** The picture of the last pick (the number of the object drawn at each pixel), kept, as the base keeps its own, until the view changes: a mouse that moves over a view that does not change draws once. */
    private pickImage: HTMLCanvas3D.PickImage | null = null;
    private viewInverse: Float32Array = mat4.create();
    private lighting: HomeLighting | null = null;
    /** The measure of Auto's level by the frames' intervals (section 8), while one is to be made. */
    private probe: HTMLCanvas3D.Probe | null = null;
    /** True when the measure asks the next frame at once: asked after the frame drawn, as a repaint during a frame is that frame's. */
    private probeFrame = false;

    public constructor(canvasId: string | HTMLCanvasElement, offscreen?: boolean) {
        this.offscreen = offscreen === true;
        const element = typeof canvasId === "string" ? document.getElementById(canvasId) : canvasId;
        if (!(element instanceof HTMLCanvasElement)) {
            throw new Error("No canvas");
        }
        this.canvas = element;
        const gl = this.canvas.getContext("webgl2");
        if (gl == null) {
            throw "No WebGL";
        }
        this.gl = gl;
        this.rendererMade = HTMLCanvas3D.createRenderer(this.canvas, gl);
        this.configure(this.rendererMade);
        this.listen();
        this.camera = new Three.PerspectiveCamera();
        this.camera.matrixAutoUpdate = false;
        this.camera.matrixWorldAutoUpdate = false;
        const repaint = (): void => this.repaint();
        // Textures are filtered anisotropically at the best the graphics card gives up to 16 (the renderer says 0 when the extension is missing: 1)
        this.textures = new ThreeTextures(repaint, (): number => Math.max(1, Math.min(16, this.renderer.capabilities.getMaxAnisotropy())));
        this.materials = new ThreeMaterials(this.textures);
        this.threeScene = new ThreeScene(this.materials, repaint);
        this.updateViewportSize();
    }

    /**
     * Returns the HTML element used to view this component at screen.
     */
    public getHTMLElement(): HTMLCanvasElement {
        return this.canvas;
    }

    /**
     * Returns the depth bits count in WebGL.
     */
    public getDepthBits(): number {
        const bits: unknown = this.gl.getParameter(this.gl.DEPTH_BITS);
        return typeof bits === "number" ? bits : 0;
    }

    /**
     * Sets the field of view of this component.
     */
    public setFieldOfView(fieldOfView: number): void {
        if (this.fieldOfView !== fieldOfView) {
            this.fieldOfView = fieldOfView;
            this.repaint();
        }
    }

    /**
     * Sets the front clip distance of the frustrum.
     */
    public setFrontClipDistance(frontClipDistance: number): void {
        if (this.frontClipDistance !== frontClipDistance) {
            this.frontClipDistance = frontClipDistance;
            this.repaint();
        }
    }

    /**
     * Sets the back clip distance of the frustrum.
     */
    public setBackClipDistance(backClipDistance: number): void {
        if (this.backClipDistance !== backClipDistance) {
            this.backClipDistance = backClipDistance;
            this.repaint();
        }
    }

    /**
     * Returns the given transformation filled with one used to view the scene.
     */
    public getViewPlatformTransform(transform: Float32Array): Float32Array {
        return mat4.copy(transform, this.viewPlatformTransform);
    }

    /**
     * Updates the transformation used to view the scene and redraws it.
     */
    public setViewPlatformTransform(viewPlatformTransform: Float32Array): void {
        if (this.viewPlatformTransform !== viewPlatformTransform) {
            this.viewPlatformTransform = viewPlatformTransform;
            this.repaint();
        }
    }

    /**
     * Updates the viewport size from HTML canvas size.
     */
    public updateViewportSize(): void {
        let width: number;
        let height: number;
        const bounds = this.canvas.getBoundingClientRect();
        const visible = bounds.width !== 0 && bounds.height !== 0;
        if (visible) {
            width = bounds.width;
            height = bounds.height;
        } else {
            // May happen for offscreen or invisible canvas
            width = this.canvas.width;
            height = this.canvas.height;
        }
        const ratio = visible ? this.screenRatio() : 1;
        this.shown = visible;
        if (this.viewportWidth !== width || this.viewportHeight !== height || this.pixelRatio !== ratio) {
            const ratioChanged = this.pixelRatio !== ratio;
            this.viewportWidth = width;
            this.viewportHeight = height;
            this.pixelRatio = ratio;
            if (this.rendererMade != null) {
                // the canvas gets the CSS size times the ratio, the viewport and the projection (the CSS size's) follow
                if (ratioChanged) {
                    this.rendererMade.setPixelRatio(ratio);
                }
                this.rendererMade.setSize(HTMLCanvas3D.sizeFor(width, ratio), HTMLCanvas3D.sizeFor(height, ratio), false);
            }
            if (visible) {
                this.repaint();
            }
        }
    }

    /**
     * Returns the size to give Three.js for a canvas to have, at <code>ratio</code>, the pixels its box of <code>size</code> CSS pixels has on the screen (item 117).
     * Three.js floors the size of the canvas and rounds the one of its viewport: a size a little over the pixels gives both the same when their quotient falls short of them.
     */
    private static sizeFor(size: number, ratio: number): number {
        const pixels = Math.round(size * ratio);
        const exact = pixels / ratio;
        return Math.floor(exact * ratio) === pixels ? exact : (pixels + 0.25) / ratio;
    }

    /**
     * Lights the view with <code>lighting</code> (the home's sun, moon and sky; call it before {@link #setScene}): the materials become physical, the graph's own
     * lights are not built, the level of Auto is the one of this graphics card (section 8 of the lighting design), the background pass draws the realistic sky when
     * the lighting uses it, and the pixel ratio is 1 at Low. <code>null</code> gives the view its own lighting back.
     */
    public setLighting(lighting: HomeLighting | null): void {
        if (this.lighting != null && this.lighting !== lighting) {
            this.lighting.release();
        }
        this.lighting = lighting;
        this.materials.setPhysical(lighting != null);
        this.threeScene.setSceneLights(lighting == null);
        this.probe = null;
        if (lighting != null) {
            lighting.configure(this.renderer, this.threeScene, this.materials);
            const name = this.rendererName();
            const kept = lighting.readAutoLevel(name);
            if (kept != null) {
                lighting.setAutoLevel(kept);
            } else {
                this.measureAgain(lighting, name);
            }
        } else {
            this.configure(this.renderer);
            // no shadow maps without the lighting, which asked them
            this.renderer.shadowMap.enabled = false;
        }
        this.updateViewportSize();
        this.repaint();
    }

    /**
     * Returns what the renderer did (a test reading, ruling P-F8): the programs it compiled, the shadow maps drawn again and the environment maps made by the
     * lighting, and the textures it holds.
     */
    public getRenderInfo(): HTMLCanvas3D.RenderInfo {
        const info = this.renderer.info;
        return {
            programs: info.programs != null ? info.programs.length : 0,
            shadowUpdates: this.lighting != null ? this.lighting.getShadowUpdates() : 0,
            environmentMaps: this.lighting != null ? this.lighting.getEnvironmentMaps() : 0,
            textures: info.memory.textures,
            calls: info.render.calls,
            triangles: info.render.triangles,
            vegetation: this.lighting != null ? this.lighting.getVegetation().getInfo() : null
        };
    }

    /** Starts a measure of Auto's level for the renderer named <code>rendererName</code>, from the card's level (section 8). */
    private measureAgain(lighting: HomeLighting, rendererName: string): void {
        const level = this.autoLevel(rendererName);
        lighting.setAutoLevel(level);
        // Auto never goes below Medium: only High is measured, to step down to Medium
        this.probe = level === "high" ? {rendererName: rendererName, times: []} : null;
    }

    /** Draws the next frame of the measure of Auto's level, when the frame just drawn asked it. */
    private afterFrame(): void {
        if (this.probeFrame) {
            this.probeFrame = false;
            this.repaint();
        }
    }

    /** Returns the name of the renderer of the graphics card: its unmasked name (<code>WEBGL_debug_renderer_info</code>), else its masked one. */
    private rendererName(): string {
        const gl = this.gl;
        const debug = gl.getExtension("WEBGL_debug_renderer_info");
        const name: unknown = debug != null ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
        return typeof name === "string" ? name : "";
    }

    /**
     * Returns the level of Auto for this graphics card before it is measured (section 8): the renderer's name, the processor's cores and the largest texture.
     */
    private autoLevel(rendererName: string): LightingSettings.Level {
        const gl = this.gl;
        const maxTextureSize: unknown = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        const cores = typeof navigator !== "undefined" && typeof navigator.hardwareConcurrency === "number" ? navigator.hardwareConcurrency : 1;
        return LightingSettings.autoLevel(rendererName, cores, typeof maxTextureSize === "number" ? maxTextureSize : 0);
    }

    /**
     * Measures Auto's level after a frame (section 8): from the end of the home's first complete frame (a scene, its textures loaded), {@link HTMLCanvas3D.PROBE_FRAMES}
     * frames are drawn in a row; when the median of their intervals is above {@link HTMLCanvas3D.PROBE_LIMIT} ms High steps down to Medium, which is the floor of Auto.
     * The level found is kept for this renderer's name in the lighting's storage, which is read before the measure next time. A quality chosen by hand is not measured.
     */
    private measure(): void {
        const probe = this.probe;
        const lighting = this.lighting;
        if (probe == null || lighting == null || lighting.getSettings().quality !== "auto" || this.scene == null
                || (probe.times.length === 0 && !this.isLoadingCompleted())) {
            return;
        }
        probe.times.push(HTMLCanvas3D.now());
        if (probe.times.length <= HTMLCanvas3D.PROBE_FRAMES) {
            this.probeFrame = true;
            return;
        }
        const intervals = probe.times.slice(1).map((time: number, i: number): number => time - probe.times[i]).sort((a: number, b: number): number => a - b);
        const middle = intervals.length / 2;
        const median = (intervals[middle - 1] + intervals[middle]) / 2;
        probe.times = [];
        let level = lighting.getQuality();
        if (median > HTMLCanvas3D.PROBE_LIMIT && level === "high") {
            level = "medium";
            lighting.setAutoLevel(level);
        }
        lighting.writeAutoLevel(probe.rendererName, level);
        this.probe = null;
    }

    /**
     * Displays the given scene in the canvas.
     * @param scene  the scene to view in this component
     * @param onprogression  progression call back
     */
    public setScene(scene: Node3D, onprogression?: (part: string, info: string, percentage: number) => void): void {
        this.listen();
        this.pickImage = null;
        this.threeScene.setRoot(scene, onprogression);
        this.scene = scene;
        if (this.offscreen) {
            this.canvasNeededRepaint = true;
            if (onprogression !== undefined) {
                onprogression(ModelLoader.BINDING_MODEL, "", 1);
            }
        } else {
            setTimeout((): void => {
                if (onprogression !== undefined) {
                    onprogression(ModelLoader.BINDING_MODEL, "", 1);
                }
                this.drawScene();
                this.afterFrame();
            }, 0);
        }
    }

    /**
     * Returns the scene viewed in this component.
     */
    public getScene(): Node3D | null {
        return this.scene;
    }

    /**
     * Repaints as soon as possible the scene of this component: one frame, however many repaints were asked before it is drawn.
     */
    public repaint(): void {
        this.pickImage = null;
        if (!this.canvasNeededRepaint) {
            this.canvasNeededRepaint = true;
            if (!this.offscreen) {
                requestAnimationFrame((): void => {
                    if (this.canvasNeededRepaint) {
                        this.drawPending();
                        this.afterFrame();
                    }
                });
            }
        }
    }

    /**
     * Draws the frame a repaint asked for. The flag is cleared whatever the frame does: a frame that throws must not leave it set, or no repaint would ever ask a frame
     * again and the view would stay as it is for good (the vegetation fix wave, ruling FW-1).
     */
    private drawPending(): void {
        try {
            this.drawScene();
        } finally {
            this.canvasNeededRepaint = false;
        }
    }

    /**
     * Returns <code>mat4</code> filled with the transformation used to obtain pixel point from virtual world coordinates.
     * @param aspect  image aspect ratio (width / height)
     */
    public getVirtualWorldToImageTransform(transform: Float32Array, aspect?: number): Float32Array {
        const ratio = aspect !== undefined ? aspect : this.viewportWidth / this.viewportHeight;
        const verticalFieldOfView = 2 * Math.atan(Math.tan(this.fieldOfView / 2) / ratio);
        if (this.projectionPolicy === HTMLCanvas3D.PARALLEL_PROJECTION) {
            mat4.ortho(transform, -1, 1, -1, 1, this.frontClipDistance, this.backClipDistance);
        } else {
            mat4.perspective(transform, verticalFieldOfView, ratio, this.frontClipDistance, this.backClipDistance);
        }
        return transform;
    }

    /**
     * Returns <code>true</code> if all data of the scene are ready to be displayed.
     */
    public isLoadingCompleted(): boolean {
        return this.textures.isLoadingCompleted();
    }

    /**
     * Creates an image of canvas content.
     * @param observer  a function that will receive the generated image as parameter.
     * @return the image of the canvas
     */
    public getImage(observer?: (image: HTMLImageElement) => void): HTMLImageElement {
        // Return image with possible missing texture images
        if (this.canvasNeededRepaint) {
            this.drawPending();
        }
        const image = new Image();
        image.crossOrigin = "anonymous";
        let imageLoadingListener: (() => void) | undefined;
        if (observer !== undefined) {
            const observed = observer;
            imageLoadingListener = (): void => {
                image.removeEventListener("load", imageLoadingListener as () => void);
                observed(image);
            };
            image.addEventListener("load", imageLoadingListener);
        }
        image.src = this.canvas.toDataURL();
        if (image.width !== 0 && imageLoadingListener !== undefined) {
            imageLoadingListener();
        }
        return image;
    }

    /**
     * Frees buffers and other resources used by this component: the scene, the materials and the textures of Three.js, and its renderer, which is made again
     * so that the component and its canvas stay usable (a new scene can be set; so can a new component on the same canvas).
     */
    public clear(): void {
        this.probe = null;
        this.threeScene.dispose();
        if (this.lighting != null) {
            // the lighting goes with the home: the view, usable again, has its own
            this.lighting.release();
            this.lighting = null;
            this.materials.setPhysical(false);
            this.threeScene.setSceneLights(true);
        }
        this.textures.dispose();
        for (const side of Object.keys(this.flats)) {
            this.flats[side].dispose();
        }
        this.flats = {};
        this.pickImage = null;
        this.unlisten();
        const renderer = this.rendererMade;
        if (renderer != null) {
            // the canvas shows the background colour, as a frame with no scene draws it, drawn at once because the renderer goes: a view that nobody uses again keeps none
            this.clearCanvas(renderer);
            renderer.dispose();
            this.rendererMade = null;
        }
        this.scene = null;
    }

    /**
     * Returns Three.js's renderer, made (as the view's own was) when the view had none: after a {@link #clear()}, the first thing that draws makes it.
     */
    private get renderer(): HTMLCanvas3D.Renderer {
        let renderer = this.rendererMade;
        if (renderer == null) {
            renderer = HTMLCanvas3D.createRenderer(this.canvas, this.gl);
            this.rendererMade = renderer;
            this.configure(renderer);
            renderer.setPixelRatio(this.pixelRatio);
            renderer.setSize(HTMLCanvas3D.sizeFor(this.viewportWidth, this.pixelRatio), HTMLCanvas3D.sizeFor(this.viewportHeight, this.pixelRatio), false);
        }
        return renderer;
    }

    /**
     * Sets the projection policy of this component.
     * @param projectionPolicy  PARALLEL_PROJECTION or PERSPECTIVE_PROJECTION
     */
    public setProjectionPolicy(projectionPolicy: number): void {
        this.projectionPolicy = projectionPolicy;
    }

    /**
     * Returns the closest shape displayed at client coordinates (x, y) among the displayed objects, or <code>null</code>: the pickable objects are drawn once,
     * each in the flat colour of its number, in a target of the size of the canvas, and the colour of the pixel under the point is read. As the base does, the picture is
     * kept until the view is drawn again, so the picks of a mouse that moves over a view that does not change draw nothing more.
     */
    public getClosestShapeAt(x: number, y: number): Shape3D | null {
        const bounds = this.canvas.getBoundingClientRect();
        if (this.scene == null || this.gl.isContextLost() || !(x >= bounds.left && y >= bounds.top && x < bounds.right && y < bounds.bottom)) {
            return null;
        }
        const width = this.canvas.width;
        const height = this.canvas.height;
        const pixelX = Math.min(width - 1, Math.floor((x - bounds.left) / bounds.width * width));
        const pixelY = Math.min(height - 1, Math.floor((y - bounds.top) / bounds.height * height));
        let image = this.pickImage;
        if (image == null || image.width !== width || image.height !== height) {
            image = this.drawPickImage(width, height);
            this.pickImage = image;
        }
        if (image == null) {
            return null;
        }
        // the first row of what the graphics card gives is the bottom of the picture
        const offset = ((height - 1 - pixelY) * width + pixelX) * 4;
        const found = image.pixels[offset] * 65536 + image.pixels[offset + 1] * 256 + image.pixels[offset + 2];
        return found !== 0xFFFFFF && found < image.nodes.length ? image.nodes[found] : null;
    }

    /**
     * Draws the picture of a pick: the pickable objects in the flat colour of their number, white where nothing is drawn, as the canvas is seen (its size, the projection
     * and the view platform of the scene). Returns <code>null</code> when the view cannot be inverted, and nothing is drawn.
     */
    private drawPickImage(width: number, height: number): HTMLCanvas3D.PickImage | null {
        const target = new Three.WebGLRenderTarget(width, height, {depthBuffer: true, stencilBuffer: false});
        const swaps: HTMLCanvas3D.Swap[] = [];
        const hidden: ThreeTypes.Object3D[] = [];
        const nodes: Shape3D[] = [];
        // white, what a pixel that was not drawn holds
        const pixels = new Uint8Array(width * height * 4).fill(255);
        let drawn = false;
        try {
            this.threeScene.forEachPickable((object: ThreeTypes.Mesh | ThreeTypes.LineSegments, node: Shape3D): void => {
                swaps.push({object: object, material: object.material, onBeforeRender: object.onBeforeRender});
                nodes.push(node);
            });
            // What is not pickable (the panes of glass, for one) is not drawn, as in the base: a pick goes through it. Every object is hidden, then the pickable
            // ones are shown (one pass over the scene: a home has tens of thousands of objects)
            this.threeScene.scene.traverse((object: ThreeTypes.Object3D): void => {
                if ((object instanceof Three.Mesh || object instanceof Three.LineSegments) && object.visible) {
                    object.visible = false;
                    hidden.push(object);
                }
            });
            // Each pickable object is drawn with the one flat material of its side (made once, kept for the next pick) in the colour of its number, which its own
            // onBeforeRender puts in the material's uniform just before the object is drawn
            swaps.forEach((swap: HTMLCanvas3D.Swap, index: number): void => {
                const flat = this.flatMaterial(swap.material.side, swap.material.polygonOffset);
                swap.object.visible = true;
                swap.object.material = flat;
                swap.object.onBeforeRender = (): void => {
                    flat.uniforms.color.value.setRGB(((index >>> 16) & 0xFF) / 255, ((index >>> 8) & 0xFF) / 255, (index & 0xFF) / 255);
                    flat.uniformsNeedUpdate = true;
                };
            });
            const inverse = mat4.invert(mat4.create(), this.viewPlatformTransform);
            if (inverse != null) {
                this.setCamera(this.getVirtualWorldToImageTransform(mat4.create(), width / height), this.viewPlatformTransform, inverse);
                this.renderer.setRenderTarget(target);
                this.renderer.setClearColor(HTMLCanvas3D.NO_PICK, 1);
                this.renderer.clear(true, true, false);
                this.renderer.render(this.threeScene.scene, this.camera);
                this.renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
                drawn = true;
            }
        } finally {
            this.renderer.setRenderTarget(null);
            for (const object of hidden) {
                object.visible = true;
            }
            for (const swap of swaps) {
                swap.object.material = swap.material;
                swap.object.onBeforeRender = swap.onBeforeRender;
            }
            target.dispose();
        }
        return drawn ? {width: width, height: height, pixels: pixels, nodes: nodes} : null;
    }

    /**
     * Returns the flat material a pick draws the objects of a side with, made on the first pick: a shader that gives every pixel the colour of its uniform (the colour
     * of the number of the object being drawn, set just before it is drawn). The three of them (one per side) and their programs live until the view is cleared, so a
     * click compiles nothing and no material is made or disposed per object.
     */
    private flatMaterial(side: number, biased: boolean): ThreeTypes.ShaderMaterial {
        const name = biased ? "b" + side : String(side);
        const kept = this.flats[name];
        if (kept != null) {
            return kept;
        }
        const flat = new Three.ShaderMaterial({
            uniforms: {color: {value: new Three.Color()}},
            vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
            fragmentShader: "uniform vec3 color; void main() { gl_FragColor = vec4(color, 1.0); }",
            side: side as ThreeTypes.Material["side"],
            polygonOffset: biased,
            polygonOffsetFactor: ThreeMaterials.PICK_BIAS_FACTOR,
            polygonOffsetUnits: ThreeMaterials.PICK_BIAS_UNITS
        });
        this.flats[name] = flat;
        return flat;
    }

    // --- The drawing ------------------------------------------------------------------------------------------------------------------------------------------------------

    /** The exposure of the tone mapping: a white wall that faces the default light of a home has the brightness it had before the colours were managed (within a few levels). */
    private static readonly EXPOSURE: number = 1.4;

    /** The colour that no object has: the clear colour of the picking target (white). */
    private static readonly NO_PICK: number = 0xFFFFFF;

    /**
     * Makes the renderer draw in what the base did: no automatic clear (the two passes clear by hand), no conversion of the colours, the opaque objects in the order of
     * the scene (the base's) and the transparent ones from the farthest to the closest by the centre of their shape's bounds.
     */
    private configure(renderer: HTMLCanvas3D.Renderer): void {
        renderer.autoClear = false;
        // The colours of the model are sRGB and so is the output; the lit shapes are tone mapped (Neutral, which leaves the colours it does not compress as they are) at an exposure that
        // keeps the brightness of a white wall in the default light (the pick draws into a target, where neither the conversion nor the tone mapping applies)
        renderer.outputColorSpace = Three.SRGBColorSpace;
        renderer.toneMapping = Three.NeutralToneMapping;
        renderer.toneMappingExposure = HTMLCanvas3D.EXPOSURE;
        renderer.setOpaqueSort((a: ThreeTypes.RenderItem, b: ThreeTypes.RenderItem): number => a.id - b.id);
        renderer.setTransparentSort((a: ThreeTypes.RenderItem, b: ThreeTypes.RenderItem): number => {
            const difference = this.zOrderOf(a.object) - this.zOrderOf(b.object);
            return difference !== 0 && !isNaN(difference) ? difference : a.id - b.id;
        });
    }

    /**
     * Asks for a frame when the browser gives the graphics context back after losing it: Three.js builds its buffers and textures again by itself.
     */
    private readonly restored = (): void => {
        if (this.lighting != null) {
            this.lighting.contextRestored();
        }
        this.repaint();
    };

    /**
     * Takes the size of the canvas again when the screen's resolution changes (the window moved to another screen): the ratio, then a frame. The query that
     * told it is let go and a new one watches the new resolution.
     */
    private readonly resolutionChanged = (): void => {
        this.stopWatchingResolution();
        this.watchResolution();
        this.updateViewportSize();
        this.repaint();
    };

    private watchResolution(): void {
        const query = window.matchMedia("(resolution: " + window.devicePixelRatio + "dppx)");
        query.addEventListener("change", this.resolutionChanged);
        this.resolution = query;
    }

    private stopWatchingResolution(): void {
        if (this.resolution != null) {
            this.resolution.removeEventListener("change", this.resolutionChanged);
            this.resolution = null;
        }
    }

    private listen(): void {
        if (!this.listening) {
            this.listening = true;
            this.canvas.addEventListener("webglcontextrestored", this.restored);
            this.watchResolution();
        }
    }

    private unlisten(): void {
        if (this.listening) {
            this.listening = false;
            this.canvas.removeEventListener("webglcontextrestored", this.restored);
            this.stopWatchingResolution();
        }
    }

    /**
     * Returns the device pixels the screen has for a CSS pixel, up to 2 (a canvas of a phone's 3 would cost more than it shows), and 1 at the lighting's Low quality.
     */
    private screenRatio(): number {
        return this.lighting != null && this.lighting.getQuality() === "low" ? 1 : Math.min(2, window.devicePixelRatio);
    }

    /**
     * Returns the depth of the centre of the bounds of the shape of <code>object</code> in the view of the frame being drawn (HTMLCanvas3D.js 1139-1158). An object that is
     * not one of the scene's own (an instanced mesh of the vegetation) has no shape: the centre of its bounding sphere is taken, an instanced mesh's over its instances,
     * else its origin (the vegetation fix wave, ruling FW-1: the sort used to throw, every frame, and the view drew nothing more).
     */
    private zOrderOf(object: ThreeTypes.Object3D): number {
        let zOrder = this.zOrders[object.id];
        if (zOrder === undefined) {
            const centre = HTMLCanvas3D.centreOf(object, this.threeScene.nodeOf(object));
            const world = mat4.mul(mat4.create(), this.viewInverse, object.matrixWorld.elements);
            const x = centre[0];
            const y = centre[1];
            const z = centre[2];
            zOrder = world[2] * x + world[6] * y + world[10] * z + world[14];
            this.zOrders[object.id] = zOrder;
        }
        return zOrder;
    }

    /**
     * Returns the centre, in the object's own space, of the bounds of <code>node</code>, the shape <code>object</code> shows, or for none of the bounding sphere of
     * <code>object</code>: an instanced mesh's (its instances), else its geometry's (computed when it has none), else the origin.
     */
    private static centreOf(object: ThreeTypes.Object3D, node: Shape3D | null): number[] {
        if (node != null) {
            const bounds = node.getBounds();
            const lower = vec3.create();
            const upper = vec3.create();
            bounds.getLower(lower);
            bounds.getUpper(upper);
            return [(lower[0] + upper[0]) / 2, (lower[1] + upper[1]) / 2, (lower[2] + upper[2]) / 2];
        }
        let sphere: ThreeTypes.Sphere | null = null;
        if (object instanceof Three.InstancedMesh) {
            if (object.boundingSphere == null) {
                object.computeBoundingSphere();
            }
            sphere = object.boundingSphere;
        } else if (object instanceof Three.Mesh) {
            const geometry = object.geometry;
            if (geometry.boundingSphere == null) {
                geometry.computeBoundingSphere();
            }
            sphere = geometry.boundingSphere;
        }
        return sphere != null ? [sphere.center.x, sphere.center.y, sphere.center.z] : [0, 0, 0];
    }

    private setCamera(projection: Float32Array, view: Float32Array, viewInverse: Float32Array): void {
        this.camera.projectionMatrix.fromArray(projection);
        this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
        this.camera.matrixWorld.fromArray(view);
        this.camera.matrixWorldInverse.fromArray(viewInverse);
    }

    /**
     * Returns the red, green, blue and alpha (0 to 1) of the background of the canvas, which is the colour the frame is cleared to.
     */
    private backgroundColor(): number[] {
        let css = getComputedStyle(this.canvas).backgroundColor;
        if (css === "") {
            css = this.canvas.style.backgroundColor;
        }
        const match = /^rgba?\(\s*([0-9.]+)[\s,]+([0-9.]+)[\s,]+([0-9.]+)(?:[\s,/]+([0-9.]+))?\s*\)$/.exec(css);
        if (match == null) {
            return [0, 0, 0, 1];
        }
        // The base divided by 256 (HTMLCanvas3D.js 1056), so that white clears to 255/256: kept
        return [Number(match[1]) / 256, Number(match[2]) / 256, Number(match[3]) / 256, match[4] !== undefined ? Number(match[4]) : 1];
    }

    /**
     * Clears the canvas to its background colour (the first thing a frame does).
     */
    private clearCanvas(renderer: HTMLCanvas3D.Renderer): void {
        const color = this.backgroundColor();
        // the colour of the canvas is sRGB: it is cleared to exactly that
        renderer.setClearColor(new Three.Color().setRGB(color[0], color[1], color[2], Three.SRGBColorSpace), color[3]);
        renderer.clear(true, true, false);
    }

    /**
     * Draws the prepared scene at screen: the background with its own projection, then the scene above it.
     */
    private drawScene(): void {
        if (this.rendererMade == null && this.scene == null) {
            // a frame asked for before a clear(), and nothing to show since: the canvas was blanked then
            return;
        }
        if (this.shown && this.screenRatio() !== this.pixelRatio) {
            // the window is on another screen: the canvas is made again at its ratio before the frame clears it
            this.updateViewportSize();
        }
        // the renderer counts a frame's calls and triangles over all its passes: the count is reset here, not by each render (getRenderInfo)
        this.renderer.info.reset();
        const viewInverse = mat4.invert(mat4.create(), this.viewPlatformTransform);
        if (this.lighting != null) {
            // first: the environment map it may make changes the renderer's target and clear colour; the camera is the scene's of this frame (the lamps nearest to it)
            if (viewInverse != null) {
                this.setCamera(this.getVirtualWorldToImageTransform(mat4.create()), this.viewPlatformTransform, viewInverse);
            }
            if (this.lighting.takeMeasureRequest()) {
                // Auto chosen again (ruling T4-A): the level kept for this card is forgotten and measured again
                const name = this.rendererName();
                this.lighting.clearAutoLevel(name);
                this.measureAgain(this.lighting, name);
            }
            this.lighting.beforeRender(this.renderer, this.camera);
        }
        this.clearCanvas(this.renderer);
        if (this.scene != null && viewInverse != null) {
            this.viewInverse = viewInverse;
            this.zOrders = {};
            // Convert horizontal field of view to vertical
            const verticalFieldOfView = 2 * Math.atan(this.viewportHeight / this.viewportWidth * Math.tan(this.fieldOfView / 2));
            // First draw background geometries (contained in a unit sphere), seen from the centre
            const projection = mat4.create();
            if (this.projectionPolicy === HTMLCanvas3D.PARALLEL_PROJECTION) {
                mat4.ortho(projection, -1, 1, -1, 1, 0.001, 1);
            } else {
                mat4.perspective(projection, verticalFieldOfView, this.viewportWidth / this.viewportHeight, 0.001, 1);
            }
            const backgroundTransform = mat4.clone(this.viewPlatformTransform);
            backgroundTransform[12] = 0;
            backgroundTransform[13] = 0;
            backgroundTransform[14] = 0;
            const backgroundInverse = mat4.invert(mat4.create(), backgroundTransform);
            if (backgroundInverse != null) {
                this.setCamera(projection, backgroundTransform, backgroundInverse);
                if (this.lighting != null && this.lighting.usesSkyScene()) {
                    // the realistic sky, then the background with its own sky hidden: its ground stays (ruling P-F5)
                    this.renderer.render(this.lighting.getSkyScene(), this.camera);
                    const sky = this.threeScene.getBackgroundSky();
                    const shown = sky.map((mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments): boolean => mesh.visible);
                    for (const mesh of sky) {
                        mesh.visible = false;
                    }
                    this.renderer.render(this.threeScene.background, this.camera);
                    sky.forEach((mesh: ThreeTypes.Mesh | ThreeTypes.LineSegments, i: number): void => {
                        mesh.visible = shown[i];
                    });
                } else {
                    this.renderer.render(this.threeScene.background, this.camera);
                }
            }
            // Reset depth buffer to draw the scene above background
            this.renderer.clearDepth();
            this.setCamera(this.getVirtualWorldToImageTransform(projection), this.viewPlatformTransform, viewInverse);
            this.renderer.render(this.threeScene.scene, this.camera);
        }
        this.measure();
    }
}

namespace HTMLCanvas3D {
    /** What the drawing uses of Three.js's renderer (the class itself has all of it): a seam for the tests, which draw with a renderer that records its calls. */
    export interface Renderer {
        autoClear: boolean;
        outputColorSpace: string;
        toneMapping: number;
        toneMappingExposure: number;
        capabilities: LampBudget.Capabilities & {getMaxAnisotropy(): number};
        shadowMap: {enabled: boolean; autoUpdate: boolean; needsUpdate: boolean};
        info: {programs: unknown[] | null; memory: {textures: number}; autoReset: boolean; render: {calls: number; triangles: number}; reset(): void};
        setPixelRatio(ratio: number): void;
        setSize(width: number, height: number, updateStyle?: boolean): void;
        setClearColor(color: ThreeTypes.Color | number, alpha?: number): void;
        clear(color?: boolean, depth?: boolean, stencil?: boolean): void;
        clearDepth(): void;
        render(scene: ThreeTypes.Scene, camera: ThreeTypes.PerspectiveCamera): void;
        setRenderTarget(target: ThreeTypes.WebGLRenderTarget | null): void;
        readRenderTargetPixels(target: ThreeTypes.WebGLRenderTarget, x: number, y: number, width: number, height: number, buffer: Uint8Array): void;
        setOpaqueSort(sort: (a: ThreeTypes.RenderItem, b: ThreeTypes.RenderItem) => number): void;
        setTransparentSort(sort: (a: ThreeTypes.RenderItem, b: ThreeTypes.RenderItem) => number): void;
        dispose(): void;
    }

    /** The measure of Auto's level: the renderer's name it is kept under, the times of the frames measured so far. */
    export interface Probe {
        rendererName: string;
        times: number[];
    }

    /** The frames drawn in a row after the first complete one to measure Auto's level, the median interval (ms) above which it steps down (section 8). */
    export const PROBE_FRAMES = 12;
    export const PROBE_LIMIT = 34;

    /** The clock of the measure (ms): a seam for the tests. */
    export let now = (): number => Date.now();

    /** What the renderer did (ruling P-F8). */
    export interface RenderInfo {
        programs: number;
        shadowUpdates: number;
        environmentMaps: number;
        textures: number;
        /** The draw calls and the triangles of the last whole frame: the background pass, the shadow maps and the scene (the renderer's count is reset at the start of each frame). */
        calls: number;
        triangles: number;
        /** What the generated vegetation draws, <code>null</code> without a lighting. */
        vegetation: HomeVegetation.Info | null;
    }

    /** The picture of a pick: the colour of each pixel (4 bytes, the first row is the bottom of the canvas), and the shapes the colours number. */
    export interface PickImage {
        width: number;
        height: number;
        pixels: Uint8Array;
        nodes: Shape3D[];
    }

    /** An object of the scene shown with the flat material of its pick, and the material it has. */
    export interface Swap {
        object: ThreeTypes.Mesh | ThreeTypes.LineSegments;
        material: ThreeTypes.Material;
        onBeforeRender: ThreeTypes.Object3D["onBeforeRender"];
    }

    /**
     * Makes the renderer of a canvas that has a WebGL 2 context: the context is the one made with the browser's default attributes (anti-aliasing included, as the
     * base's), and Three.js is given it. A context is kept by the page for its canvas, and a canvas gets a renderer again after a {@link HTMLCanvas3D#clear()} (a new home,
     * an opened one) or a new view: so
     * - the pixel storage of the context is put back to WebGL's defaults first. Three.js leaves it as its last texture upload set it (flipped, premultiplied), and the
     *   empty 3D and array textures a new renderer's state uploads are refused while it is so (the warnings "texImage3D: FLIP_Y or PREMULTIPLY_ALPHA isn't allowed for
     *   uploading 3D textures", final review A, I1);
     * - a renderer makes, when it is made and again when the browser gives a lost context back, the empty textures and the frame buffers of its state, and its
     *   <code>dispose()</code> does not delete them: each view and each icon would leave them behind. They are noted as they are made (the context's functions are
     *   wrapped only meanwhile, then put back as they were: a function of the context's class is not left as an own property), and deleted by the renderer's
     *   <code>dispose()</code>; those of a lost context are gone with it and are dropped, not deleted;
     * - once the context is lost, the objects Three.js made on it before (the buffers of a geometry, the textures and frame buffers of a target, the programs) are
     *   still held by the scene and by Three.js's managers of before the loss, which delete them when they are disposed after the context was given back (the sky
     *   made again, a model loaded meanwhile): the context's delete functions are guarded from the loss to the renderer's <code>dispose()</code>, and an object of the
     *   lost context is not deleted on the new one (the warnings "INVALID_OPERATION: delete: object does not belong to this context", final review A, M3).
     */
    export let createRenderer: (canvas: HTMLCanvasElement, context: WebGL2RenderingContext) => Renderer =
        (canvas: HTMLCanvasElement, context: WebGL2RenderingContext): Renderer => {
            resetPixelStorage(context);
            const state = new StateObjects(context);
            const deletes = new LostObjects(context);
            // the context is lost: from now on, what was made on it is deleted with it
            const lost = (): void => deletes.guard();
            canvas.addEventListener("webglcontextlost", lost);
            // the browser gives a lost context back: this listener runs before Three.js's own (made by its constructor, below), which makes the state again
            const restoring = (): void => {
                state.drop();
                state.watch();
            };
            canvas.addEventListener("webglcontextrestored", restoring);
            let renderer: ThreeTypes.WebGLRenderer;
            state.watch();
            try {
                renderer = new Three.WebGLRenderer({canvas: canvas, context: context});
                // a frame is several renders (the background, the shadow maps, the scene): drawScene resets the count once, so that the info counts the whole frame
                renderer.info.autoReset = false;
            } catch (ex) {
                canvas.removeEventListener("webglcontextlost", lost);
                canvas.removeEventListener("webglcontextrestored", restoring);
                throw ex;
            } finally {
                state.unwatch();
            }
            // and this one after it
            const restored = (): void => state.unwatch();
            canvas.addEventListener("webglcontextrestored", restored);
            const dispose = renderer.dispose;
            renderer.dispose = (): void => {
                canvas.removeEventListener("webglcontextlost", lost);
                canvas.removeEventListener("webglcontextrestored", restoring);
                canvas.removeEventListener("webglcontextrestored", restored);
                // Three.js's dispose deletes no program: those of the materials nobody disposes (the shadow maps' depth material, kept for the renderer's life)
                // would stay on the context, one more for each closed home and each clear() (the speed bench of the lighting plan's Task 6)
                const programs = renderer.info.programs;
                if (programs != null) {
                    for (const program of programs.splice(0)) {
                        program.destroy();
                    }
                }
                dispose.call(renderer);
                // the state's objects are deleted by the context's own functions (a frame buffer never bound is not one that the guard knows)
                deletes.unguard();
                state.delete();
            };
            return renderer;
        };

    /** The pixel storage parameters of a context, set to WebGL's defaults (the values of Three.js's own <code>WebGLState.reset()</code>). */
    function resetPixelStorage(context: WebGL2RenderingContext): void {
        context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, false);
        context.pixelStorei(context.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        context.pixelStorei(context.UNPACK_COLORSPACE_CONVERSION_WEBGL, context.BROWSER_DEFAULT_WEBGL);
        context.pixelStorei(context.UNPACK_ALIGNMENT, 4);
        context.pixelStorei(context.UNPACK_ROW_LENGTH, 0);
        context.pixelStorei(context.UNPACK_IMAGE_HEIGHT, 0);
        context.pixelStorei(context.UNPACK_SKIP_PIXELS, 0);
        context.pixelStorei(context.UNPACK_SKIP_ROWS, 0);
        context.pixelStorei(context.UNPACK_SKIP_IMAGES, 0);
        context.pixelStorei(context.PACK_ALIGNMENT, 4);
        context.pixelStorei(context.PACK_ROW_LENGTH, 0);
        context.pixelStorei(context.PACK_SKIP_PIXELS, 0);
        context.pixelStorei(context.PACK_SKIP_ROWS, 0);
    }

    /** The delete functions of a context that {@link LostObjects} guards. */
    interface DeleteFunctions {
        deleteBuffer?: (buffer: WebGLBuffer | null) => void;
        deleteFramebuffer?: (frameBuffer: WebGLFramebuffer | null) => void;
        deleteProgram?: (program: WebGLProgram | null) => void;
        deleteRenderbuffer?: (renderBuffer: WebGLRenderbuffer | null) => void;
        deleteShader?: (shader: WebGLShader | null) => void;
        deleteTexture?: (texture: WebGLTexture | null) => void;
        deleteVertexArray?: (vertexArray: WebGLVertexArrayObject | null) => void;
    }

    const DELETE_FUNCTIONS: (keyof DeleteFunctions)[] = ["deleteBuffer", "deleteFramebuffer", "deleteProgram", "deleteRenderbuffer", "deleteShader", "deleteTexture",
        "deleteVertexArray"];

    /**
     * Returns a delete function that deletes only an object of the context as it is now: <code>is</code>, the context's query of that kind (<code>isBuffer</code>, ...),
     * answers false for an object of a context that was lost, which the context would refuse with a warning. (It answers false too for an object of the context never
     * bound, which Three.js does not make: such an object holds no memory.)
     */
    function guardedDelete<T>(context: WebGL2RenderingContext, remove: (object: T | null) => void, is: (object: T | null) => boolean): (object: T | null) => void {
        return (object: T | null): void => {
            if (object == null || is.call(context, object)) {
                remove.call(context, object);
            }
        };
    }

    /**
     * The delete functions of a context, guarded from the loss of the context ({@link #guard}) to the renderer's dispose ({@link #unguard}): an object made before the
     * loss is not deleted on the context given back.
     */
    class LostObjects {
        private readonly context: WebGL2RenderingContext;
        /** The context's own functions that the guards replaced (a function of the context's class is not one: it comes back when the guard is deleted). */
        private readonly own: DeleteFunctions = {};
        private guarding = false;

        public constructor(context: WebGL2RenderingContext) {
            this.context = context;
        }

        public guard(): void {
            if (!this.guarding) {
                this.guarding = true;
                const context = this.context;
                this.replace("deleteBuffer", guardedDelete(context, context.deleteBuffer, context.isBuffer));
                this.replace("deleteFramebuffer", guardedDelete(context, context.deleteFramebuffer, context.isFramebuffer));
                this.replace("deleteProgram", guardedDelete(context, context.deleteProgram, context.isProgram));
                this.replace("deleteRenderbuffer", guardedDelete(context, context.deleteRenderbuffer, context.isRenderbuffer));
                this.replace("deleteShader", guardedDelete(context, context.deleteShader, context.isShader));
                this.replace("deleteTexture", guardedDelete(context, context.deleteTexture, context.isTexture));
                this.replace("deleteVertexArray", guardedDelete(context, context.deleteVertexArray, context.isVertexArray));
            }
        }

        /** Puts the context's delete functions back as they were: its own ones, or those of its class. */
        public unguard(): void {
            if (this.guarding) {
                this.guarding = false;
                for (const name of DELETE_FUNCTIONS) {
                    this.restore(name);
                }
            }
        }

        private replace<K extends keyof DeleteFunctions>(name: K, guarded: DeleteFunctions[K]): void {
            // the context seen as an object whose delete functions may be deleted: deleted, the class's own come back
            const functions: DeleteFunctions = this.context;
            if (Object.prototype.hasOwnProperty.call(functions, name)) {
                this.own[name] = functions[name];
            }
            functions[name] = guarded;
        }

        private restore<K extends keyof DeleteFunctions>(name: K): void {
            const functions: DeleteFunctions = this.context;
            if (Object.prototype.hasOwnProperty.call(this.own, name)) {
                functions[name] = this.own[name];
                delete this.own[name];
            } else {
                delete functions[name];
            }
        }
    }

    /** The textures and the frame buffers a renderer's state makes on a context, noted while they are watched. */
    class StateObjects {
        private readonly context: WebGL2RenderingContext;
        private readonly textures: WebGLTexture[] = [];
        private readonly frameBuffers: WebGLFramebuffer[] = [];
        private readonly createTexture: () => WebGLTexture;
        private readonly createFramebuffer: () => WebGLFramebuffer;
        private readonly ownTexture: boolean;
        private readonly ownFramebuffer: boolean;
        private watching = false;

        public constructor(context: WebGL2RenderingContext) {
            this.context = context;
            this.createTexture = context.createTexture;
            this.createFramebuffer = context.createFramebuffer;
            this.ownTexture = Object.prototype.hasOwnProperty.call(context, "createTexture");
            this.ownFramebuffer = Object.prototype.hasOwnProperty.call(context, "createFramebuffer");
        }

        /** Notes the textures and the frame buffers made from now on (called when not watching: at the renderer's construction, and when a lost context is given back). */
        public watch(): void {
            this.watching = true;
            const context = this.context;
            context.createTexture = (): WebGLTexture => {
                const texture = this.createTexture.call(context);
                this.textures.push(texture);
                return texture;
            };
            context.createFramebuffer = (): WebGLFramebuffer => {
                const frameBuffer = this.createFramebuffer.call(context);
                this.frameBuffers.push(frameBuffer);
                return frameBuffer;
            };
        }

        /** Puts the context's functions back as they were: its own ones, or those of its class. */
        public unwatch(): void {
            if (this.watching) {
                this.watching = false;
                // the context seen as an object whose two functions may be deleted: deleted, the class's own come back
                const functions: {createTexture?: () => WebGLTexture; createFramebuffer?: () => WebGLFramebuffer} = this.context;
                if (this.ownTexture) {
                    functions.createTexture = this.createTexture;
                } else {
                    delete functions.createTexture;
                }
                if (this.ownFramebuffer) {
                    functions.createFramebuffer = this.createFramebuffer;
                } else {
                    delete functions.createFramebuffer;
                }
            }
        }

        /** Forgets the objects noted: those of a context that was lost, which went with it. */
        public drop(): void {
            this.textures.length = 0;
            this.frameBuffers.length = 0;
        }

        /** Deletes the objects noted. */
        public delete(): void {
            this.unwatch();
            this.textures.splice(0).forEach((texture: WebGLTexture): void => this.context.deleteTexture(texture));
            this.frameBuffers.splice(0).forEach((frameBuffer: WebGLFramebuffer): void => this.context.deleteFramebuffer(frameBuffer));
        }
    }
}
