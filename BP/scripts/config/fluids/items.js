import * as DoriosLib from "DoriosLib/index.js";

/**
 * Registers the default item-to-fluid insertion mappings for UtilityCraft.
 *
 * Queues all predefined fluid container items through
 * `DoriosLib.registry.registerFluidItem()` during module evaluation.
 *
 * These mappings are delivered to the listener associated with
 * "utilitycraft:register_fluid_item", which then populates
 * `FluidStorage.itemFluidStorages`.
 *
 * Purpose:
 * - Initializes the addon’s built-in fluid containers.
 * - Ensures compatibility with external addons that may register later.
 * - Provides a single centralized source of truth for insertable fluid items.
 *
 * Behavior:
 * - DoriosLib snapshots the complete definition object.
 * - The shared queue dispatches it after world load.
 * - The receiver handles adding or replacing entries.
 *
 * External addons can call the same helper without creating a world-load
 * subscription or serializing the payload themselves.
 */
const defaultFluids = {
        'minecraft:lava_bucket': { amount: 1000, type: 'lava', output: 'minecraft:bucket' },
        'utilitycraft:lava_ball': { amount: 1000, type: 'lava' },
        'minecraft:water_bucket': { amount: 1000, type: 'water', output: 'minecraft:bucket' },
        'utilitycraft:water_ball': { amount: 1000, type: 'water' },
        'minecraft:experience_bottle': { amount: 8, type: 'xp', output: 'minecraft:glass_bottle' },
        'minecraft:milk_bucket': { amount: 1000, type: 'milk', output: 'minecraft:bucket' },
        'utilitycraft:heavy_water_bucket': { amount: 1000, type: 'heavy_water', output: 'minecraft:bucket' },
        'utilitycraft:sulfuric_acid_bucket': { amount: 1000, type: 'sulfuric_acid', output: 'minecraft:bucket' },
        'utilitycraft:xp_bucket': { amount: 1000, type: 'xp', output: 'minecraft:bucket' },
        'utilitycraft:crude_oil_bucket': { amount: 1000, type: 'crude_oil', output: 'minecraft:bucket' },
        'utilitycraft:petroleum_bucket': { amount: 1000, type: 'petroleum', output: 'minecraft:bucket' },
        'utilitycraft:diesel_bucket': { amount: 1000, type: 'diesel', output: 'minecraft:bucket' },
        'utilitycraft:saline_coolant_bucket': { amount: 1000, type: 'saline_coolant', output: 'minecraft:bucket' },
};

DoriosLib.registry.registerFluidItem(defaultFluids);


/**
 * Registers the default fluid-extraction holders for UtilityCraft.
 *
 * Queues every item capable of extracting fluid from tanks through
 * `DoriosLib.registry.registerFluidHolder()`.
 *
 * The payload is consumed by the listener for
 * "utilitycraft:register_fluid_holder", which updates
 * `FluidStorage.itemFluidHolders`.
 *
 * Purpose:
 * - Defines all default items that can draw fluid from machines or tanks.
 * - Allows external addons to extend or override behavior cleanly.
 *
 * Behavior:
 * - Queues a structured object of extraction rules.
 * - The receiver creates or replaces holder definitions as needed.
 *
 * DoriosLib dispatches it after world load, one queue entry per tick.
 */

const holders = {

        // Vanilla buckets
        "minecraft:bucket": {
            types: {
                water: "minecraft:water_bucket",
                lava: "minecraft:lava_bucket",
                milk: "minecraft:milk_bucket",
                heavy_water: "utilitycraft:heavy_water_bucket",
                sulfuric_acid: "utilitycraft:sulfuric_acid_bucket",
                xp: "utilitycraft:xp_bucket",
                crude_oil: "utilitycraft:crude_oil_bucket",
                petroleum: "utilitycraft:petroleum_bucket",
                diesel: "utilitycraft:diesel_bucket",
                saline_coolant: "utilitycraft:saline_coolant_bucket"
            },
            required: 1000
        },

        // Bottle
        "minecraft:glass_bottle": {
            types: {
                xp: "minecraft:experience_bottle"
            },
            required: 8
        },
};

DoriosLib.registry.registerFluidHolder(holders);
