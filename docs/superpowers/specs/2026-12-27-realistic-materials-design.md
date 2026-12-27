# Realistic materials: design and plan

Approved by the owner on 2026-12-27 ("go for all that"): better textures, with relief and shine, on walls, floors and furniture.

## What was wrong

The default catalogue's textures are mostly 256 px or less, and only the natural ground had a normal and a roughness map
(the lighting design, section 10), so walls, floors and furniture looked flat.

## Design

1. **Catalogue.** `sh3djs/resources/MaterialTexturesCatalog.json`: 48 textures made from 44 Poly Haven ones (CC0; the container and box profile sheets also in white and anthracite, the relief of the plasters lowered) in five categories (floors, walls and
   façades, sheet metal, wood for furniture, fabric and leather), named in English, Spanish, French and German. Files in
   `sh3djs/resources/textures/materials/` with `SOURCES.json`: colour and normal maps 1024 px, roughness maps 512 px. The default
   catalogue does not change, so existing homes keep their look. `NaturalTexturesCatalog` gets the same three translations.
2. **The maps of a texture.** A `polyhaven#` texture has its maps beside its colour map in the catalogue: `<name>-normal.jpg` and
   `<name>-roughness.jpg`. No table: a texture added to a catalogue with its two files has its relief.
3. **Any surface.** The image given to an appearance carries the catalogue id of its texture (`TextureImage.catalogId`), set where an
   appearance asks for a texture (`Object3DBranch.requestTexture`). `ThreeMaterials` asks `SurfaceRelief` (which replaces
   `NaturalGround`) for the maps of that id, and draws again once they are loaded. The ground is one surface among the others.
   A home read from a zip or from a host keeps its relief, because the id, not the file, finds the maps.
4. **Shine.** The roughness map gives the roughness; a surface the user made shiny scales it by its own roughness / 0.85.
   A transparent surface (glass) takes no relief.
5. **Not in the previews, the plan or the icons:** only the physical materials of the home's 3D view, as before.

## Not here

The maps of the furniture models themselves (a model's own texture has no catalogue id), and textures attached to a host's products.

## Steps

1. `SurfaceRelief` and its unit tests, from `NaturalGround`'s; `catalogId` on the image; `ThreeMaterials`; `HomeLighting`.
2. The catalogue, its files and licences; `EditorBootstrap` loads it.
3. An e2e scenario: a wall, a floor and a piece of furniture with a material show relief, and still do after saving and opening.
4. Pictures before and after; the speed of a frame with textured walls against the budget of the lighting design, section 11.
