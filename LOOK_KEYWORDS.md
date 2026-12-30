# Every look-library keyword, judged for the home page walk

97 keywords: 38 used, 2 tried and removed, 57 not used.

| Keyword | Verdict | Where, or why not |
|---|---|---|
| Procedural texture | Used | Plaster, wood grain, stone, cobbles, talavera tile: all made by formula, so nothing extra downloads |
| Photo textures | Not used | Would add megabytes to a page people may open on a weak signal |
| Tile color variation | Used | Cobbles and talavera tiles each vary a little |
| Peeling paint | Not used | Reads as neglected; this place should feel cared for |
| Texture splatting | Not used | No mixed ground here |
| Decal projection | Not used | Signs are flat, so simple printed panels do the job |
| Physically based rendering (PBR) | Not used | The scene uses its own lighter light model, which keeps it fast |
| Microfacet shading | Not used | Same reason as PBR |
| Roughness map | Not used | Shine is set per object instead |
| Sheen shader | Used | Soft edge on the curtain, blanket, pillows and teddy bear |
| Bouclé texture | Not used | No upholstery |
| Travertine | Not used | Carved stone suits a mission front better |
| Texture layering | Used | Stucco, stone, wood, tile and cloth side by side |
| Surface imperfections | Used | Trowel marks in the plaster, mottled stone |
| Detail mapping | Used | Fine tooth in the plaster and stone up close |
| Translucency | Used | Sun through petals and paper banners |
| Anisotropic highlights | Not used | No brushed metal large enough to see |
| Clearcoat | Not used | Car paint already reflects the sky more at an angle |
| Parallax occlusion mapping | Not used | Too costly on phones for what it adds |
| Triplanar mapping | Not used | No cliffs or odd shapes that stretch a texture |
| Iridescence | Not used | Nothing here is pearl or soap film |
| Wet surface shading | Not used | It is a dry, warm morning |
| Displacement mapping | Used | Folds in the blanket and curtain are real shape |
| Hydraulic erosion | Not used | No terrain |
| Geometry clipmaps | Not used | No terrain |
| Wave function collapse | Not used | One small square, placed by hand |
| Normal mapping | Used | Ripples in the water and the bear's pile, by formula |
| Alpha mask | Used | Leaves, petals and cut-paper banners |
| Interior mapping | Used | Lit rooms behind the windows that shift as you pass |
| Beveled edges | Used | Furniture, bed, bedside table and light bar |
| Wind animation | Used | Trees, flowers, paper banners and curtain |
| GPU grass | Used | A little dry grass at the border posts |
| Surface scattering | Used | Fallen petals and flowers |
| Soft shadows | Used | Edge of the sun on floors and walls |
| Penumbra | Used | That edge widens with distance |
| Contact shadows | Used | Under the car, bed, table, benches and pots |
| Ambient occlusion | Used | Darker corners, by formula |
| Rim light (Fresnel) | Tried, removed | No visible difference in the on/off test |
| Area light | Not used | Sun and lamps are enough |
| Image-based lighting (IBL) | Not used | Glossy things reflect a simple sky by formula instead |
| Global illumination | Used | Approximate only: floor and wall color spill onto each other |
| Path tracing | Not used | Far too slow for a live web page |
| Emissive material | Used | Lamps, windows, monitor and the car's light bar |
| Cove lighting | Not used | Rooms are open to the sky |
| Pendant light cluster | Used | Strings of bulbs over the square and terrace |
| Volumetric light | Used | Sun shafts in the rooms, on stronger computers only. Cut by about 40% because they washed out the cards |
| Bloom | Not used | Whole-screen effect; a painted glow around each lamp costs almost nothing |
| Filmic tone mapping | Used | Highlights roll off softly |
| Color grading (LUT) | Used | Cool shadows and warm lights, by formula |
| Light flicker | Not used | The light bar breathes slowly instead; flicker is stressful here |
| Cascaded shadow maps | Not used | Shadows are calculated from the building's shape |
| Shadow maps | Not used | Same |
| Virtual shadow maps | Not used | Same |
| Caustics | Used | Threads of light on the fountain bed |
| Planar reflection | Used | Polished floors mirror the rooms |
| Water shader | Used | Fountain |
| Reflection probe | Not used | Formula reflections are enough |
| Screen space reflections (SSR) | Not used | The mirrored floor already does this |
| Fresnel reflection | Used | Floors, car, glass and water |
| Rain on glass | Not used | No rain |
| Atmospheric scattering | Used | Warm glow near the low sun, haze with distance |
| Volumetric fog | Used | Very light, distance only |
| Bioluminescence | Not used | Wrong mood |
| Gerstner waves | Not used | A fountain has no swell |
| Flow maps | Not used | No stream |
| Volumetric clouds | Not used | Drawn clouds look right and are far cheaper |
| Dust motes | Tried, removed | Changed 0.2% of the picture at most |
| Particle system | Used | Fountain drops |
| GPU particles | Used | Those drops are moved by the graphics card |
| Soft particles | Not used | No smoke or mist |
| Heat haze | Not used | Nothing hot |
| Japandi | Not used | Wrong culture for this house |
| Mid-century modern | Not used | Same |
| Biophilic design | Used | Jacaranda, bougainvillea, orange trees, flower pots |
| Fluted paneling | Not used | Not part of a mission house |
| Built-in shelving | Not used | Rooms must stay clear so the cards read |
| Sheer curtain | Used | Windows and hospital bed |
| Layered rugs | Used | One woven rug under the family table, not a stack |
| Sectional sofa | Not used | The table is the gathering place |
| Wingtip vortices | Not used | Aircraft |
| Vapor cone | Not used | Aircraft |
| Shock diamonds | Not used | Aircraft |
| Quaternion rotation | Not used | The camera never points straight up |
| Skeletal animation | Not used | No people, on purpose: no invented faces |
| Control rig | Not used | Same |
| Full body IK | Not used | Same |
| Fracture | Not used | Nothing breaks here |
| Soft body | Not used | Nothing is pressed |
| Gaussian splatting | Not used | Needs a real place to scan. Worth it if a partner church says yes |
| 4D Gaussian splatting | Not used | Same, and heavy |
| Vertex animation textures | Not used | Doves and leaves are simple enough without it |
| Texture compression (KTX2) | Not used | Textures are drawn on the spot; there is almost nothing to compress |
| Instancing | Used | Thousands of leaves and petals in a few draws |
| Level of detail | Used | Phone, laptop and desktop versions |
| Bindless rendering | Not used | Not available on the web |
| Memory streaming | Not used | The whole home page loads in under 1 MB |
| Spatial audio | Not used | Unsafe: sound could give away someone who is hiding |
