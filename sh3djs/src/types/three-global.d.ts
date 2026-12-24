/*
 * The page global `Three` (lib/three.min.js, which bin/lib/build-three.mjs bundles from sh3djs/src/three/three-entry.mjs: only the classes listed there exist)
 * and the type namespace `ThreeTypes` of the classes the drawing holds, both typed from @types/three. The package is read by the `three` project only
 * (skipLibCheck: its declarations do not compile at the ES5 library level the page is built at; our files are checked in full).
 */
declare const Three: typeof import("three");

declare namespace ThreeTypes {
    type Box3 = import("three").Box3;
    type BufferAttribute = import("three").BufferAttribute;
    type BufferGeometry = import("three").BufferGeometry;
    type Color = import("three").Color;
    type CubeCamera = import("three").CubeCamera;
    type Group = import("three").Group;
    type Intersection = import("three").Intersection;
    type Raycaster = import("three").Raycaster;
    type AmbientLight = import("three").AmbientLight;
    type DirectionalLight = import("three").DirectionalLight;
    type FogExp2 = import("three").FogExp2;
    type InstancedMesh = import("three").InstancedMesh<BufferGeometry, Material>;
    type LineBasicMaterial = import("three").LineBasicMaterial;
    type LineSegments = import("three").LineSegments<BufferGeometry, Material>;
    type Material = import("three").Material;
    type Matrix4 = import("three").Matrix4;
    type Mesh = import("three").Mesh<BufferGeometry, Material>;
    type MeshBasicMaterial = import("three").MeshBasicMaterial;
    type MeshLambertMaterial = import("three").MeshLambertMaterial;
    type MeshPhongMaterial = import("three").MeshPhongMaterial;
    type MeshStandardMaterial = import("three").MeshStandardMaterial;
    type PMREMGenerator = import("three").PMREMGenerator;
    type ShaderMaterial = import("three").ShaderMaterial;
    type Object3D = import("three").Object3D;
    type PerspectiveCamera = import("three").PerspectiveCamera;
    type PointLight = import("three").PointLight;
    type RenderItem = import("three").RenderItem;
    type Scene = import("three").Scene;
    type Side = import("three").Side;
    type Sphere = import("three").Sphere;
    type Texture = import("three").Texture;
    type WebGLRenderer = import("three").WebGLRenderer;
    type WebGLRenderTarget = import("three").WebGLRenderTarget;
    type WebGLCubeRenderTarget = import("three").WebGLCubeRenderTarget;
}
