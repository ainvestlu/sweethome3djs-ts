/*
 * ThreeSky.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the realistic sky of the home's 3D view, drawn by a shader (the gradient, the haze band, the sun and the moon with their
 * halos, the stars), and the environment map that the sky lights the home with (the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md,
 * section 5.1 "Sky" and "Sky light", ruling L-G and L-I; section 4.3, the stars, ruling L-F).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The sky: a scene of one sphere around the background pass's camera, whose shader draws the sky the sky model gives (the colours of the table, the Neutral tone
 * mapping undone, divided by the exposure, so that the tone mapping shows them as the table has them), and the environment map made from a second scene of the same
 * gradient over the ground, with no sun: the light of the sky, whose radiance is the table's colours as they are, times the white balance.
 *
 * The environment map is Three.js's PMREM of that scene, made without filtering the scene again for each sky (the speed bench of the lighting plan's Task 6: about
 * 0.5 s a map on a software renderer, so a drag of the time made each frame that long). The scene's radiance is a sum of three fixed weights of the direction (the
 * horizon's, the zenith's, the ground's) times the colours of the sky, and the PMREM is linear, a weighted mean of the scene: the PMREM of the three weights, one in
 * each channel (the basis), is made once per renderer, and each map is a pass over the levels of its own target that adds the basis's channels times the colours.
 */
class ThreeSky {
    /** The sky's scene, drawn by the background pass before the background when the home has no sky texture. */
    public readonly scene: ThreeTypes.Scene;
    private readonly skyMesh: ThreeTypes.Mesh;
    private readonly skyMaterial: ThreeTypes.ShaderMaterial;
    private readonly environmentScene: ThreeTypes.Scene;
    private readonly environmentMesh: ThreeTypes.Mesh;
    private readonly environmentMaterial: ThreeTypes.ShaderMaterial;
    /** The material of the pass that makes a map from the basis: the colours of the sky and of the ground, the basis and the level drawn. */
    private readonly combineMaterial: ThreeTypes.ShaderMaterial;
    private readonly combineMesh: ThreeTypes.Mesh;
    private generator: ThreeSky.Generator | null = null;
    private generatorRenderer: HTMLCanvas3D.Renderer | null = null;
    /** The PMREM of the weights of the horizon, the zenith and the ground (red, green, blue), and the size it was asked at. */
    private basis: ThreeSky.Target | null = null;
    private basisSize = 0;
    private environment: ThreeSky.Output | null = null;

    public constructor() {
        this.skyMaterial = new Three.ShaderMaterial({
            uniforms: {
                zenith: {value: new Three.Vector3()},
                horizon: {value: new Three.Vector3()},
                sunColor: {value: new Three.Vector3()},
                sunDirection: {value: new Three.Vector3(0, 1, 0)},
                sunVisible: {value: 0},
                sunHalo: {value: ThreeSky.DAY_HALO},
                moonDirection: {value: new Three.Vector3(0, -1, 0)},
                moonIlluminated: {value: 0},
                stars: {value: 0},
                siderealAngle: {value: 0},
                latitude: {value: 0},
                north: {value: new Three.Vector3(0, 0, -1)},
                east: {value: new Three.Vector3(1, 0, 0)},
                exposure: {value: 1},
                neutral: {value: 1}
            },
            vertexShader: ThreeSky.VERTEX_SHADER,
            fragmentShader: ThreeSky.skyShader(),
            side: Three.DoubleSide,
            depthWrite: false
        });
        this.skyMesh = new Three.Mesh(ThreeSky.sphere(ThreeSky.SKY_RADIUS), this.skyMaterial);
        this.skyMesh.frustumCulled = false;
        this.scene = new Three.Scene();
        this.scene.add(this.skyMesh);
        // the shader of the sky light with the colours of the basis: the weight of the horizon in red, the zenith's in green, the ground's in blue
        this.environmentMaterial = new Three.ShaderMaterial({
            uniforms: {
                zenith: {value: new Three.Vector3(0, 1, 0)},
                horizon: {value: new Three.Vector3(1, 0, 0)},
                ground: {value: new Three.Vector3(0, 0, 1)},
                balance: {value: new Three.Vector3(1, 1, 1)}
            },
            vertexShader: ThreeSky.VERTEX_SHADER,
            fragmentShader: ThreeSky.environmentShader(),
            side: Three.DoubleSide,
            depthWrite: false
        });
        this.environmentMesh = new Three.Mesh(ThreeSky.sphere(ThreeSky.ENVIRONMENT_RADIUS), this.environmentMaterial);
        this.environmentMesh.frustumCulled = false;
        this.environmentScene = new Three.Scene();
        this.environmentScene.add(this.environmentMesh);
        this.combineMaterial = new Three.ShaderMaterial({
            uniforms: {
                basis: {value: null},
                level: {value: 0},
                zenith: {value: new Three.Vector3()},
                horizon: {value: new Three.Vector3()},
                ground: {value: new Three.Vector3()},
                balance: {value: new Three.Vector3(1, 1, 1)}
            },
            vertexShader: ThreeSky.VERTEX_SHADER,
            fragmentShader: ThreeSky.COMBINE_SHADER,
            side: Three.DoubleSide,
            depthTest: false,
            depthWrite: false
        });
        this.combineMesh = new Three.Mesh(this.environmentMesh.geometry, this.combineMaterial);
        this.combineMesh.frustumCulled = false;
    }

    /**
     * Sets the sky of the look <code>state</code>, the direction toward the sun <code>toSun</code>, the moon <code>moon</code> in the scene, the local sidereal angle
     * <code>siderealAngle</code>, the latitude <code>latitude</code> (radians) and the north direction <code>northDirection</code> of the home's compass, which turn the stars.
     */
    public update(state: SkyModel.State, toSun: number[], moon: Astronomy.Moon, siderealAngle: number, latitude: number, northDirection: number): void {
        const uniforms = this.skyMaterial.uniforms;
        const sunElevation = Math.asin(Math.max(-1, Math.min(1, toSun[1]))) * 180 / Math.PI;
        ThreeSky.set(uniforms.zenith.value, state.zenith);
        ThreeSky.set(uniforms.horizon.value, state.horizon);
        ThreeSky.set(uniforms.sunColor.value, state.sunColor);
        ThreeSky.set(uniforms.sunDirection.value, toSun);
        // the sun shows from -4 degrees, as its light does, fading in up to the horizon
        uniforms.sunVisible.value = Math.max(0, Math.min(1, (sunElevation - ThreeSky.SUN_SHOWN_FROM) / -ThreeSky.SUN_SHOWN_FROM));
        uniforms.sunHalo.value = ThreeSky.haloStrength(sunElevation);
        ThreeSky.set(uniforms.moonDirection.value, moon.direction);
        uniforms.moonIlluminated.value = moon.illuminated;
        uniforms.stars.value = state.stars;
        uniforms.siderealAngle.value = siderealAngle;
        uniforms.latitude.value = latitude;
        ThreeSky.set(uniforms.north.value, Astronomy.direction(0, 0, northDirection));
        ThreeSky.set(uniforms.east.value, Astronomy.direction(0, Math.PI / 2, northDirection));
        uniforms.exposure.value = state.exposure;
        const environment = this.combineMaterial.uniforms;
        ThreeSky.set(environment.zenith.value, state.zenith);
        ThreeSky.set(environment.horizon.value, state.horizon);
        ThreeSky.set(environment.balance.value, state.whiteBalance);
    }

    /**
     * Tells the sky the tone mapping that draws it: Three.js's Neutral (<code>neutral</code> true), whose offset and compression the sky's shader undoes so that the
     * sky shows the table's colours, or ACES Filmic, which it leaves as it is.
     */
    public setNeutral(neutral: boolean): void {
        this.skyMaterial.uniforms.neutral.value = neutral ? 1 : 0;
    }

    /**
     * Makes the environment map of the sky set by the last {@link #update}, over a ground of radiance <code>groundColor</code> (linear RGB), drawn by
     * <code>renderer</code> at <code>size</code>, and returns its texture: the basis, Three.js's <code>PMREMGenerator.fromScene</code> of the weights, made the first
     * time for a renderer and a size, then every level of the map drawn from it. The map is the same texture at each call for a renderer and a size, drawn again.
     */
    public makeEnvironment(renderer: HTMLCanvas3D.Renderer, groundColor: number[], size: number): ThreeTypes.Texture {
        let generator = this.generator;
        if (generator == null || this.generatorRenderer !== renderer) {
            this.forget();
            generator = ThreeSky.createGenerator(renderer);
            this.generator = generator;
            this.generatorRenderer = renderer;
        }
        let basis = this.basis;
        let environment = this.environment;
        if (basis == null || environment == null || this.basisSize !== size) {
            this.release();
            basis = generator.fromScene(this.environmentScene, 0, ThreeSky.NEAR, ThreeSky.FAR, {size: size});
            environment = ThreeSky.createOutput(basis);
            this.basis = basis;
            this.basisSize = size;
            this.environment = environment;
        }
        const uniforms = this.combineMaterial.uniforms;
        ThreeSky.set(uniforms.ground.value, groundColor);
        uniforms.basis.value = basis.texture;
        for (let level = 0; level < environment.levels; level++) {
            uniforms.level.value = level;
            environment.draw(renderer, level, this.combineMesh);
        }
        return environment.texture;
    }

    /**
     * Disposes the environment map, its basis and the generator that made them: the graphics context they were made on was lost, or the renderer goes. The next
     * {@link #makeEnvironment} makes them again.
     */
    public forget(): void {
        this.release();
        if (this.generator != null) {
            this.generator.dispose();
            this.generator = null;
            this.generatorRenderer = null;
        }
    }

    /** Disposes the environment map and its basis. */
    private release(): void {
        if (this.environment != null) {
            this.environment.dispose();
            this.environment = null;
        }
        if (this.basis != null) {
            this.basis.dispose();
            this.basis = null;
        }
    }

    /**
     * Disposes the environment map, its generator, and the materials and geometries of the two scenes.
     */
    public dispose(): void {
        this.forget();
        this.skyMaterial.dispose();
        this.skyMesh.geometry.dispose();
        this.environmentMaterial.dispose();
        this.combineMaterial.dispose();
        this.environmentMesh.geometry.dispose();
    }

    private static set(vector: unknown, values: ArrayLike<number>): void {
        if (vector instanceof Three.Vector3) {
            vector.set(values[0], values[1], values[2]);
        }
    }

    /** Returns a sphere of <code>radius</code> around the origin, 48 parts around and 24 from pole to pole, its positions alone (the shaders read the direction). */
    private static sphere(radius: number): ThreeTypes.BufferGeometry {
        const around = 48;
        const down = 24;
        const positions: number[] = [];
        const indices: number[] = [];
        for (let j = 0; j <= down; j++) {
            const polar = j * Math.PI / down;
            for (let i = 0; i <= around; i++) {
                const azimuth = i * 2 * Math.PI / around;
                positions.push(radius * Math.sin(polar) * Math.cos(azimuth), radius * Math.cos(polar), radius * Math.sin(polar) * Math.sin(azimuth));
            }
        }
        for (let j = 0; j < down; j++) {
            for (let i = 0; i < around; i++) {
                const a = j * (around + 1) + i;
                const b = a + around + 1;
                indices.push(a, b, a + 1, a + 1, b, b + 1);
            }
        }
        const geometry = new Three.BufferGeometry();
        geometry.setAttribute("position", new Three.BufferAttribute(new Float32Array(positions), 3));
        geometry.setIndex(new Three.BufferAttribute(new Uint16Array(indices), 1));
        return geometry;
    }

    /** Returns <code>value</code> as a GLSL float literal. */
    private static float(value: number): string {
        return value.toFixed(8);
    }

    /** The constants of the shaders, defined with the values of this class. */
    private static defines(): string {
        const linearMoon = SkyModel.linearColor(SkyModel.MOON_COLOR).map(ThreeSky.float).join(", ");
        return [["SUN_RADIUS", ThreeSky.SUN_RADIUS], ["SUN_RADIANCE", ThreeSky.SUN_RADIANCE], ["SUN_HALO_WIDTH", ThreeSky.SUN_HALO_WIDTH],
            ["MOON_RADIUS", ThreeSky.MOON_RADIUS], ["MOON_RADIANCE", ThreeSky.MOON_RADIANCE], ["MOON_HALO_WIDTH", ThreeSky.MOON_HALO_WIDTH],
            ["MOON_HALO_STRENGTH", ThreeSky.MOON_HALO_STRENGTH], ["MOON_DIMMING", ThreeSky.MOON_DIMMING], ["STAR_GRID", ThreeSky.STAR_GRID],
            ["STAR_PROBABILITY", ThreeSky.STAR_PROBABILITY], ["STAR_RADIUS", ThreeSky.STAR_RADIUS], ["STAR_MINIMUM", ThreeSky.STAR_MINIMUM],
            ["NEUTRAL_START", ThreeSky.NEUTRAL_START], ["NEUTRAL_TOP", ThreeSky.NEUTRAL_TOP], ["NEUTRAL_DESATURATION", ThreeSky.NEUTRAL_DESATURATION]]
            .map((define: (string | number)[]): string => "#define " + define[0] + " " + ThreeSky.float(Number(define[1])) + "\n").join("")
            + "#define MOON_COLOR vec3(" + linearMoon + ")\n";
    }

    /** The gradient of the sky, shared by the two shaders: the horizon's colour up to the haze band, then the zenith's with the exponent on the height. */
    private static gradient(): string {
        return "#define HAZE_BAND " + ThreeSky.float(ThreeSky.HAZE_BAND) + "\n"
            + "#define GRADIENT_EXPONENT " + ThreeSky.float(ThreeSky.GRADIENT_EXPONENT) + "\n"
            + "uniform vec3 zenith;\nuniform vec3 horizon;\nvarying vec3 vDirection;\n"
            + "vec3 gradient(vec3 d) {\n"
            + "  float band = sin(HAZE_BAND);\n"
            + "  float height = clamp((d.y - band) / (1.0 - band), 0.0, 1.0);\n"
            + "  return mix(horizon, zenith, pow(height, GRADIENT_EXPONENT));\n"
            + "}\n";
    }

    private static skyShader(): string {
        return ThreeSky.defines() + ThreeSky.gradient()
            + "uniform float exposure;\nuniform float neutral;\n"
            // the radiance that Three.js's Neutral tone mapping (tonemapping_pars_fragment, Three.js 0.187) draws as the colour t: its compression above
            // NEUTRAL_START undone (the peak before it, then the desaturation), then its offset (0.04, or x - 6.25 x x under 0.08)
            + "vec3 unNeutral(vec3 t) {\n"
            + "  vec3 c = max(t, vec3(0.0));\n"
            + "  float peak = max(c.r, max(c.g, c.b));\n"
            + "  if (peak >= NEUTRAL_START) {\n"
            + "    float shown = min(peak, NEUTRAL_TOP);\n"
            + "    c *= shown / peak;\n"
            + "    float d = 1.0 - NEUTRAL_START;\n"
            + "    float before = d * d / (1.0 - shown) - d + NEUTRAL_START;\n"
            + "    float g = 1.0 - 1.0 / (NEUTRAL_DESATURATION * (before - shown) + 1.0);\n"
            + "    c = max((c - g * shown) / (1.0 - g), vec3(0.0)) * (before / shown);\n"
            + "  }\n"
            + "  float m = min(c.r, min(c.g, c.b));\n"
            + "  float x = m >= 0.04 ? m + 0.04 : sqrt(m / 6.25);\n"
            + "  return c + (x < 0.08 ? x - 6.25 * x * x : 0.04);\n"
            + "}\n"
            + "uniform vec3 sunColor;\nuniform vec3 sunDirection;\nuniform float sunVisible;\nuniform float sunHalo;\n"
            + "uniform vec3 moonDirection;\nuniform float moonIlluminated;\nuniform float stars;\nuniform float siderealAngle;\nuniform float latitude;\n"
            + "uniform vec3 north;\nuniform vec3 east;\n"
            + "float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123); }\n"
            // the point of a face of the cube of side 2 at the coordinates uv of the face
            + "vec3 onCube(float face, vec2 uv) {\n"
            + "  if (face < 0.5) return vec3(1.0, uv);\n"
            + "  if (face < 1.5) return vec3(-1.0, uv);\n"
            + "  if (face < 2.5) return vec3(uv.x, 1.0, uv.y);\n"
            + "  if (face < 3.5) return vec3(uv.x, -1.0, uv.y);\n"
            + "  if (face < 4.5) return vec3(uv, 1.0);\n"
            + "  return vec3(uv, -1.0);\n"
            + "}\n"
            // the light of the star of the cell of the cube grid the celestial direction c is in, if the cell has one
            + "float starLight(vec3 c) {\n"
            + "  vec3 a = abs(c);\n"
            + "  float face;\n"
            + "  vec2 uv;\n"
            + "  if (a.x >= a.y && a.x >= a.z) { face = c.x > 0.0 ? 0.0 : 1.0; uv = c.yz / a.x; }\n"
            + "  else if (a.y >= a.z) { face = c.y > 0.0 ? 2.0 : 3.0; uv = c.xz / a.y; }\n"
            + "  else { face = c.z > 0.0 ? 4.0 : 5.0; uv = c.xy / a.z; }\n"
            + "  vec2 cell = floor((uv * 0.5 + 0.5) * STAR_GRID);\n"
            + "  vec3 seed = vec3(cell, face);\n"
            + "  if (hash(seed) >= STAR_PROBABILITY) return 0.0;\n"
            + "  vec2 place = (cell + 0.2 + 0.6 * vec2(hash(seed + 17.31), hash(seed + 41.77))) / STAR_GRID * 2.0 - 1.0;\n"
            + "  vec3 star = normalize(onCube(face, place));\n"
            + "  float magnitude = hash(seed + 73.13);\n"
            + "  float brightness = mix(STAR_MINIMUM, 1.0, magnitude * magnitude);\n"
            + "  return brightness * (1.0 - smoothstep(STAR_RADIUS, STAR_RADIUS * 1.4, length(normalize(c) - star)));\n"
            + "}\n"
            // the direction d of the scene in the frame of the stars: its north, east and up parts, tilted by the latitude onto the pole, turned by the sidereal angle
            + "vec3 celestial(vec3 d) {\n"
            + "  float n = dot(d, north);\n"
            + "  float west = -dot(d, east);\n"
            + "  float x = -n * sin(latitude) + d.y * cos(latitude);\n"
            + "  float z = n * cos(latitude) + d.y * sin(latitude);\n"
            + "  return vec3(cos(siderealAngle) * x + sin(siderealAngle) * west, sin(siderealAngle) * x - cos(siderealAngle) * west, z);\n"
            + "}\n"
            + "void main() {\n"
            + "  vec3 d = normalize(vDirection);\n"
            // the table's colours with Neutral undone; the sun's halo, a glow over them, is not (undone, a colour past Neutral's white would turn pink)
            + "  vec3 table = gradient(d);\n"
            + "  vec3 sky = mix(table, unNeutral(table), neutral);\n"
            + "  float sunChord = length(d - sunDirection);\n"
            + "  float sunAngle = 2.0 * asin(min(sunChord * 0.5, 1.0));\n"
            + "  sky += sunColor * (sunHalo * sunVisible * exp(-sunAngle / SUN_HALO_WIDTH));\n"
            + "  vec3 radiance = sky / exposure;\n"
            + "  float moonUp = step(0.0, moonDirection.y);\n"
            + "  float moonChord = length(d - moonDirection);\n"
            + "  float moonAngle = 2.0 * asin(min(moonChord * 0.5, 1.0));\n"
            + "  radiance += MOON_COLOR * (MOON_HALO_STRENGTH * moonIlluminated * moonUp * exp(-moonAngle / MOON_HALO_WIDTH) / exposure);\n"
            + "  if (d.y > 0.0) {\n"
            + "    vec3 behind = radiance;\n"
            + "    if (stars > 0.0) {\n"
            + "      float dimmed = 1.0 - moonIlluminated * moonUp * max(0.0, 1.0 - moonAngle / MOON_DIMMING);\n"
            + "      float risen = smoothstep(0.0, 2.0 * sin(HAZE_BAND), d.y);\n"
            + "      radiance += vec3(starLight(celestial(d)) * stars * dimmed * risen / exposure);\n"
            + "    }\n"
            + "    if (sunChord < SUN_RADIUS) {\n"
            + "      radiance = mix(radiance, sunColor * (SUN_RADIANCE / exposure), sunVisible);\n"
            + "    }\n"
            + "    if (moonUp > 0.0 && moonChord < MOON_RADIUS) {\n"
            // the visible half of the moon, a sphere lit by the sun: its normal at this point of the disc
            + "      vec3 across = (d - moonDirection * dot(d, moonDirection)) / MOON_RADIUS;\n"
            + "      vec3 normal = across - moonDirection * sqrt(max(0.0, 1.0 - dot(across, across)));\n"
            + "      radiance = behind + vec3(MOON_RADIANCE * max(dot(normal, sunDirection), 0.0));\n"
            + "    }\n"
            + "  }\n"
            + "  gl_FragColor = vec4(radiance, 1.0);\n"
            + "  #include <tonemapping_fragment>\n"
            + "  #include <colorspace_fragment>\n"
            + "}\n";
    }

    private static environmentShader(): string {
        return ThreeSky.gradient()
            + "uniform vec3 ground;\nuniform vec3 balance;\n"
            + "void main() {\n"
            + "  vec3 d = normalize(vDirection);\n"
            + "  gl_FragColor = vec4((d.y >= 0.0 ? gradient(d) : ground) * balance, 1.0);\n"
            + "}\n";
    }

    /**
     * The pass that makes a level of the map from the basis: the basis's weights in the direction of the texel, at the same level (the texel's centre: its value), times
     * the colours of the horizon, the zenith and the ground, times the white balance (the scene's radiance, {@link ThreeSky.environmentShader}, is that sum).
     */
    private static readonly COMBINE_SHADER: string = "uniform samplerCube basis;\nuniform float level;\n"
        + "uniform vec3 zenith;\nuniform vec3 horizon;\nuniform vec3 ground;\nuniform vec3 balance;\nvarying vec3 vDirection;\n"
        + "void main() {\n"
        + "  vec3 w = textureLod(basis, normalize(vDirection), level).rgb;\n"
        + "  gl_FragColor = vec4((horizon * w.r + zenith * w.g + ground * w.b) * balance, 1.0);\n"
        + "}\n";

    private static readonly VERTEX_SHADER: string = "varying vec3 vDirection;\n"
        + "void main() {\n"
        + "  vDirection = position;\n"
        + "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n"
        + "}\n";
}

namespace ThreeSky {
    const TO_RADIANS = Math.PI / 180;

    /** The radius of the sky's sphere: inside the background pass's far plane (1). */
    export const SKY_RADIUS = 0.95;
    /** The radius of the environment's sphere, and the planes of the cube camera that draws it. */
    export const ENVIRONMENT_RADIUS = 10;
    export const NEAR = 0.1;
    export const FAR = 100;

    /** The gradient: the exponent on the height (the sky model's), and the band at the horizon that has the horizon's colour (section 5.1). */
    export const GRADIENT_EXPONENT = SkyModel.GRADIENT_EXPONENT;
    export const HAZE_BAND = 3 * TO_RADIANS;
    /** The sun's disc: its drawn radius and its radiance before the exposure divides it (section 5.1). */
    export const SUN_RADIUS = 0.5 * TO_RADIANS;
    export const SUN_RADIANCE = 40;
    /** The sun's halo: its width (an exponential falloff), its strength by day and below 6 degrees (section 5.1). */
    export const SUN_HALO_WIDTH = 12 * TO_RADIANS;
    export const DAY_HALO = 0.25;
    export const LOW_HALO = 0.6;
    /** The sun elevations (degrees) between which the halo goes from its low strength to its day strength (ruling of Task 2: a ramp, no jump at 6 degrees). */
    export const LOW_HALO_BELOW = 6;
    export const DAY_HALO_FROM = 10;
    /** The sun elevation (degrees) from which the sun shows, as its light (section 5.1). */
    export const SUN_SHOWN_FROM = -4;
    /**
     * The moon's disc: its drawn radius and its radiance, not divided by the exposure (section 5.1); its faint halo, a colour shown as the sky's, divided by the
     * exposure (ruling of Task 2; its fix round: 0.15 shown, what the halo of 0.08 showed at the night's former exposure, 1.9).
     */
    export const MOON_RADIUS = 0.6 * TO_RADIANS;
    export const MOON_RADIANCE = 1.2;
    export const MOON_HALO_WIDTH = 4 * TO_RADIANS;
    export const MOON_HALO_STRENGTH = 0.15;
    /** Three.js 0.187's Neutral tone mapping: where its compression starts, the top of a colour the sky's shader undoes (just under white), its desaturation. */
    export const NEUTRAL_START = 0.76;
    export const NEUTRAL_TOP = 0.99;
    export const NEUTRAL_DESATURATION = 0.15;
    /** The angle around the moon within which it dims the stars (section 4.3). */
    export const MOON_DIMMING = 15 * TO_RADIANS;
    /** The stars (section 4.3): a cube grid of STAR_GRID x STAR_GRID cells a face, a star in a part of them (about 2 500 in all), their drawn radius and the light of the faintest. */
    export const STAR_GRID = 48;
    export const STAR_PROBABILITY = 0.18;
    export const STAR_RADIUS = 0.12 * TO_RADIANS;
    export const STAR_MINIMUM = 0.35;

    /**
     * Returns the strength of the sun's halo at the sun elevation <code>sunElevation</code> (degrees): 0.6 below 6 degrees, 0.25 by day from 10 degrees, linear between.
     */
    export function haloStrength(sunElevation: number): number {
        const f = Math.max(0, Math.min(1, (sunElevation - LOW_HALO_BELOW) / (DAY_HALO_FROM - LOW_HALO_BELOW)));
        return LOW_HALO + (DAY_HALO - LOW_HALO) * f;
    }

    /** What makes environment maps: Three.js's <code>PMREMGenerator</code>. */
    export interface Generator {
        fromScene(scene: ThreeTypes.Scene, sigma: number, near: number, far: number, options: {size: number}): Target;
        dispose(): void;
    }

    /** A PMREM: the render target that holds it, the size of its faces, its texture whose mipmaps are its levels. */
    export interface Target {
        texture: ThreeTypes.Texture;
        width: number;
        dispose(): void;
    }

    /** The environment map: its texture, its number of levels, the pass that draws a level of it (the mesh of the combining material), its disposal. */
    export interface Output {
        texture: ThreeTypes.Texture;
        levels: number;
        draw(renderer: HTMLCanvas3D.Renderer, level: number, mesh: ThreeTypes.Mesh): void;
        dispose(): void;
    }

    /**
     * Makes the environment map that the basis <code>basis</code> is drawn into: a render target of the PMREM's layout (as <code>PMREMGenerator</code> allocates its
     * own, Three.js 0.187: a cube of the basis's size, half floats, linear colours, its levels listed as mipmaps from the size down, no mipmaps made), each level drawn
     * by a cube camera of the sky's planes.
     */
    export let createOutput = (basis: Target): Output => {
        const size = basis.width;
        const target = new Three.WebGLCubeRenderTarget(size, {minFilter: Three.LinearMipmapLinearFilter, generateMipmaps: false, type: Three.HalfFloatType,
            colorSpace: Three.LinearSRGBColorSpace, depthBuffer: false});
        const levels: {data: Uint8Array; width: number; height: number}[] = [];
        for (let level = 0; level < basis.texture.mipmaps.length; level++) {
            levels.push({data: new Uint8Array(0), width: size >> level, height: size >> level});
        }
        target.texture.mipmaps = levels;
        target.texture.name = "PMREM";
        target.texture.isPMREMTexture = true;
        const camera = new Three.CubeCamera(NEAR, FAR, target);
        return {
            texture: target.texture,
            levels: levels.length,
            draw: (renderer: HTMLCanvas3D.Renderer, level: number, mesh: ThreeTypes.Mesh): void => {
                if (!(renderer instanceof Three.WebGLRenderer)) {
                    throw new Error("The environment map needs a WebGLRenderer");
                }
                // the renderer draws into the target's viewport, not scaled to the level (as PMREMGenerator._renderCube does)
                camera.activeMipmapLevel = level;
                target.viewport.set(0, 0, size >> level, size >> level);
                camera.update(renderer, mesh);
                target.viewport.set(0, 0, size, size);
            },
            dispose: (): void => {
                target.dispose();
            }
        };
    };

    /** Makes the generator of a renderer, which must be Three.js's: a seam for the tests, which have no WebGL. */
    export let createGenerator = (renderer: HTMLCanvas3D.Renderer): Generator => {
        if (renderer instanceof Three.WebGLRenderer) {
            return new Three.PMREMGenerator(renderer);
        }
        throw new Error("The environment map needs a WebGLRenderer");
    };
}
