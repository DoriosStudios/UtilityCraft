Gas Generators produce more power, and each mB of Hydrogen now provides more energy. This update fixes recipe books when UtilityCraft and Heavy Machinery are active together.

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

Contributors: @Kauziin, @Milo504
