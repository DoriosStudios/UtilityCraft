Gas Generators produce more power, and each mB of Hydrogen now provides more energy. This update brings the Incinerator and Primitive Forge in line with Bedrock 26.70 furnace recipes, fixes machine outputs and recoloring, and restores recipe books when Heavy Machinery is active.

<!-- Upcoming release: v3.6.4. -->
<!-- Previous release: extras/past_changelogs/changelog_v3.6.3.md -->
<!-- Deferred work: extras/future_changelogs/multi-resource-networks.md. Add release entries only after implementation and in-game validation. -->

## BLOCKS

### Generators

- **Gas Generator**
    - Increased power output for both fuels. Hydrogen now yields 600 DE/mB, up from 560 DE/mB.
    - **Basic**
        - Hydrogen increased from 16 to 25 DE/t and Methane from 32 to 50 DE/t.
    - **Advanced**
        - Hydrogen increased from 64 to 100 DE/t and Methane from 128 to 200 DE/t.
    - **Expert**
        - Hydrogen increased from 256 to 400 DE/t and Methane from 512 to 800 DE/t.
    - **Ultimate**
        - Hydrogen increased from 1,600 DE/t (1.6 kDE/t) to 2,500 DE/t (2.5 kDE/t) and Methane from 3,200 DE/t (3.2 kDE/t) to 5,000 DE/t (5 kDE/t).

## FLUIDS

- Removed built-in support for filling and emptying water and lava cells from Cloud's Fluid Cells.

## RECIPES

### Crusher

- Added Orange, Red, and Yellow Poplar Leaves. Each block yields two String.

### Incinerator and Primitive Forge

- Added charcoal recipes for all 20 wood and stripped wood blocks, plus regular and stripped Pale Oak and Poplar Logs.
- Added Leaf Litter from all 14 leaf types, Glass from Red Sand, and Light Gray Glazed Terracotta from Light Gray Terracotta.
- Added smelting for Resin Clumps. Each clump yields one Resin Brick.
- Added smelting for all four compression tiers of Raw Energized Iron Blocks. Each produces one Energized Iron Block of the same compression tier.
- Added recycling for chainmail armor and for iron, gold, and copper spears, horse armor, and nautilus armor. Each piece yields one matching nugget. Chainmail yields one Iron Nugget.
- Changed the recycling yield for iron, gold, and copper tools, swords, and player armor from one ingot to one nugget per piece.
- Cobbled Deepslate now smelts into Deepslate, and Stone Bricks now smelt into Cracked Stone Bricks.
- Removed recycling for Titanium and Aetherium equipment from Ascendant Technology.
- Removed the built-in recipes for Eternal Steak, Draconium Ingots, Auxillium ores, Coagulated Blood, Ardite, Aluminium, Cobalt, and Seared Bricks.

### Infuser

- Removed 160 recipes that consumed dye without changing the item's color.

### Magmatic Chamber

- Added **Water Ball** to the recipe book. The Magmatic Chamber turns one Water Ball into 1,000 mB of water for 10 DE.

### Seed Synthesizer

- Use **Chorus Flower** to grow Chorus Fruit. The machine and its recipe book now accept only the flower as the input for this recipe.

## UI/UX

- **Chemical Converter** and **Electrolyzer**
    - Base recipes and their previews remain available when Heavy Machinery adds its own recipes.
- **Chemical Converter**
    - Corrected the information tab to show the base Methane recipe. Four Charcoal Dust and 125 mB of Hydrogen produce 125 mB of Methane for 32,000 DE (32 kDE).
    - Select a recipe anywhere on its compact row. Each row shows the gas icon, name, and output in mB with a thin, even highlight on hover. Recipes from the same add-on sit together without gaps or black outlines.
- **Electrolyzer**
    - Each selectable recipe shows both gas outputs side by side. A shaded strip across the bottom shows the required fluid and amount.
- **Gas Generator**
    - Each tier’s tooltip lists separate output rates for Hydrogen and Methane. The information tab also shows the energy per mB of each fuel.
- **Magmatic Chamber**
    - The recipe book displays block ingredients as 3D inventory icons.
    - The recipe book now shows a single one-pixel border between rows and below the header.
- **Seed Synthesizer**
    - The recipe book now uses inventory icons for all six soils and for Bamboo, Kelp, Nether Wart, Sugar Cane, and Sea Pickles. Opening the soil list no longer requests a missing texture variable.

## BUG FIXES

- Fixed multiblocks continuing to use cells and modules after a player or explosion removed them. Use a wrench to rescan the structure after repairs.
- Fixed Water Bottle drops from the **Auto Fisher**.
- Fixed Oak Log and Oak Leaves drops from apple and oak saplings, and Flowering Azalea Leaves and Spore Blossom drops from Flowering Azalea in the **Bonsai** and **Seed Synthesizer**.
- Fixed the **Electro Press** recipe that turns four String into one White Wool.
- Fixed recoloring Glazed Terracotta to and from Light Gray in the **Infuser**.
- Fixed Poppy, Dandelion, and Sunflower drops from Grass Blocks in the **Sieve** and **Auto Sieve**.
- Fixed White Wool drops from Wool Seeds.

Contributors: @Kauziin, @Milo504
