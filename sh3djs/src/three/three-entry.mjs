// The Three.js classes the 3D drawing uses (no addon), bundled by bin/lib/build-three.mjs into dist/lib/three.min.js, which
// defines the one page global `Three`.
export {
  REVISION,
  AmbientLight, DirectionalLight, PointLight,
  BufferAttribute, BufferGeometry,
  Color, Vector3, Matrix4, Frustum, Sphere, Box3,
  Group, Mesh, InstancedMesh, LineSegments, Scene, Raycaster, Sprite, SpriteMaterial,
  PerspectiveCamera,
  LineBasicMaterial, MeshBasicMaterial, MeshLambertMaterial, MeshPhongMaterial, MeshStandardMaterial,
  FogExp2, PMREMGenerator, PCFShadowMap, CubeCamera, WebGLCubeRenderTarget, HalfFloatType,
  Texture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, LinearSRGBColorSpace, SRGBColorSpace, NeutralToneMapping, ACESFilmicToneMapping,
  FrontSide, BackSide, DoubleSide,
  ShaderChunk, ShaderMaterial,
  WebGLRenderer, WebGLRenderTarget,
} from 'three';
