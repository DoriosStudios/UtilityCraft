import * as DoriosLib from "DoriosLib/index.js";
import { system } from "@minecraft/server";

/**
 * Recipes for the Incinerator machine.
 *
 * Keys are a single input ID, or first_input|second_input for forge combinations.
 * Each value specifies
 * the resulting output item, required input quantity, and output amount.
 *
 * @constant
 * @type {SingleInputRecipes}
 */
export const furnaceRecipes = {}

const furnaceRecipesRegister = {
  // Uranium
  "utilitycraft:deepslate_uranium_ore": { output: "utilitycraft:uranium_ingot" },
  "utilitycraft:uranium_dust": { output: "utilitycraft:uranium_ingot" },
  "utilitycraft:raw_uranium": { output: "utilitycraft:uranium_ingot" },
  "utilitycraft:raw_uranium_block": { output: "utilitycraft:uranium_block" },
  // Lead
    "utilitycraft:lead_ore": { output: "utilitycraft:lead_ingot" },
    "utilitycraft:deepslate_lead_ore": { output: "utilitycraft:lead_ingot" },
    "utilitycraft:lead_dust": { output: "utilitycraft:lead_ingot" },
    "utilitycraft:raw_lead": { output: "utilitycraft:lead_ingot" },
    "utilitycraft:raw_lead_block": { output: "utilitycraft:lead_block" },
    // UtilityCraft
    "utilitycraft:raw_steel": {
        output: "utilitycraft:steel_ingot"
    },
    "utilitycraft:raw_energized_iron": {
        output: "utilitycraft:energized_iron_ingot"
    },
    "utilitycraft:iron_dust": {
        output: "minecraft:iron_ingot"
    },
    "utilitycraft:copper_dust": {
        output: "minecraft:copper_ingot"
    },
    "utilitycraft:gold_dust": {
        output: "minecraft:gold_ingot"
    },
    "utilitycraft:netherite_dust": {
        output: "minecraft:netherite_ingot"
    },
    "utilitycraft:netherite_scrap_dust": {
        output: "minecraft:netherite_scrap"
    },
    "utilitycraft:steel_dust": {
        output: "utilitycraft:steel_ingot"
    },
    "utilitycraft:energized_iron_dust": {
        output: "utilitycraft:energized_iron_ingot"
    },
    "utilitycraft:raw_steel_block": {
        output: "utilitycraft:steel_block"
    },
    "utilitycraft:raw_energized_iron_block": {
        output: "utilitycraft:energized_iron_block"
    },
    "utilitycraft:raw_leather": {
        output: "minecraft:leather"
    },
    'utilitycraft:crushed_kelp': {
        output: "minecraft:slime_ball"
    },
    "utilitycraft:quartz_dust": {
        output: "utilitycraft:silicon"
    },
    // Compressed    
    'utilitycraft:compressed_cobblestone': {
        output: "utilitycraft:compressed_stone",
        cost: 7200
    },
    'utilitycraft:double_compressed_cobblestone': {
        output: "utilitycraft:compressed_stone_2",
        cost: 64800
    },
    'utilitycraft:triple_compressed_cobblestone': {
        output: "utilitycraft:compressed_stone_3",
        cost: 583200
    },
    'utilitycraft:quadruple_compressed_cobblestone': {
        output: "utilitycraft:compressed_stone_4",
        cost: 5248800
    },
    "utilitycraft:compressed_sand": {
        output: "utilitycraft:compressed_glass",
        cost: 7200
    },
    "utilitycraft:compressed_sand_2": {
        output: "utilitycraft:compressed_glass_2",
        cost: 64800
    },
    "utilitycraft:compressed_sand_3": {
        output: "utilitycraft:compressed_glass_3",
        cost: 583200
    },
    "utilitycraft:compressed_sand_4": {
        output: "utilitycraft:compressed_glass_4",
        cost: 5248800
    },
    "utilitycraft:compressed_cobbled_deepslate": {
        output: "utilitycraft:compressed_deepslate",
        cost: 7200
    },
    "utilitycraft:compressed_cobbled_deepslate_2": {
        output: "utilitycraft:compressed_deepslate_2",
        cost: 64800
    },
    "utilitycraft:compressed_cobbled_deepslate_3": {
        output: "utilitycraft:compressed_deepslate_3",
        cost: 583200
    },
    "utilitycraft:compressed_cobbled_deepslate_4": {
        output: "utilitycraft:compressed_deepslate_4",
        cost: 5248800
    },
    "utilitycraft:compressed_raw_iron_block": {
        output: "utilitycraft:compressed_iron_block",
        cost: 7200
    },
    "utilitycraft:compressed_raw_iron_block_2": {
        output: "utilitycraft:compressed_iron_block_2",
        cost: 64800
    },
    "utilitycraft:compressed_raw_iron_block_3": {
        output: "utilitycraft:compressed_iron_block_3",
        cost: 583200
    },
    "utilitycraft:compressed_raw_iron_block_4": {
        output: "utilitycraft:compressed_iron_block_4",
        cost: 5248800
    },
    "utilitycraft:compressed_raw_gold_block": {
        output: "utilitycraft:compressed_gold_block",
        cost: 7200
    },
    "utilitycraft:compressed_raw_gold_block_2": {
        output: "utilitycraft:compressed_gold_block_2",
        cost: 64800
    },
    "utilitycraft:compressed_raw_gold_block_3": {
        output: "utilitycraft:compressed_gold_block_3",
        cost: 583200
    },
    "utilitycraft:compressed_raw_gold_block_4": {
        output: "utilitycraft:compressed_gold_block_4",
        cost: 5248800
    },
    "utilitycraft:compressed_raw_copper_block": {
        output: "utilitycraft:compressed_copper_block",
        cost: 7200
    },
    "utilitycraft:compressed_raw_copper_block_2": {
        output: "utilitycraft:compressed_copper_block_2",
        cost: 64800
    },
    "utilitycraft:compressed_raw_copper_block_3": {
        output: "utilitycraft:compressed_copper_block_3",
        cost: 583200
    },
    "utilitycraft:compressed_raw_copper_block_4": {
        output: "utilitycraft:compressed_copper_block_4",
        cost: 5248800
    },
    // Only the compressed variants retain the legacy "brute" identifiers.
    "utilitycraft:compressed_brute_steel_block": {
        output: "utilitycraft:compressed_steel_block",
        cost: 7200
    },
    "utilitycraft:compressed_brute_steel_block_2": {
        output: "utilitycraft:compressed_steel_block_2",
        cost: 64800
    },
    "utilitycraft:compressed_brute_steel_block_3": {
        output: "utilitycraft:compressed_steel_block_3",
        cost: 583200
    },
    "utilitycraft:compressed_brute_steel_block_4": {
        output: "utilitycraft:compressed_steel_block_4",
        cost: 5248800
    },
    "utilitycraft:compressed_brute_energized_iron_block": {
        output: "utilitycraft:compressed_energized_iron_block",
        cost: 7200
    },
    "utilitycraft:compressed_brute_energized_iron_block_2": {
        output: "utilitycraft:compressed_energized_iron_block_2",
        cost: 64800
    },
    "utilitycraft:compressed_brute_energized_iron_block_3": {
        output: "utilitycraft:compressed_energized_iron_block_3",
        cost: 583200
    },
    "utilitycraft:compressed_brute_energized_iron_block_4": {
        output: "utilitycraft:compressed_energized_iron_block_4",
        cost: 5248800
    },

    // Utility Useful Recipes
    "minecraft:raw_iron_block": {
        output: "minecraft:iron_block"
    },
    "minecraft:raw_gold_block": {
        output: "minecraft:gold_block"
    },
    "minecraft:raw_copper_block": {
        output: "minecraft:copper_block"
    },
    // Integrated Storage
    "ae2be:certus_quartz_dust": {
        output: "ae2be:silicon"
    },

    // BEGIN vanilla furnace (Mojang bedrock-samples 1.26.70.3, npm run generate:furnace)
    "minecraft:acacia_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:acacia_log": { output: "minecraft:charcoal" },
    "minecraft:acacia_wood": { output: "minecraft:charcoal" },
    "minecraft:ancient_debris": { output: "minecraft:netherite_scrap" },
    "minecraft:azalea_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:azalea_leaves_flowered": { output: "minecraft:leaf_litter" },
    "minecraft:basalt": { output: "minecraft:smooth_basalt" },
    "minecraft:beef": { output: "minecraft:cooked_beef" },
    "minecraft:birch_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:birch_log": { output: "minecraft:charcoal" },
    "minecraft:birch_wood": { output: "minecraft:charcoal" },
    "minecraft:black_terracotta": { output: "minecraft:black_glazed_terracotta" },
    "minecraft:blue_terracotta": { output: "minecraft:blue_glazed_terracotta" },
    "minecraft:brown_terracotta": { output: "minecraft:brown_glazed_terracotta" },
    "minecraft:cactus": { output: "minecraft:green_dye" },
    "minecraft:chainmail_boots": { output: "minecraft:iron_nugget" },
    "minecraft:chainmail_chestplate": { output: "minecraft:iron_nugget" },
    "minecraft:chainmail_helmet": { output: "minecraft:iron_nugget" },
    "minecraft:chainmail_leggings": { output: "minecraft:iron_nugget" },
    "minecraft:cherry_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:cherry_log": { output: "minecraft:charcoal" },
    "minecraft:cherry_wood": { output: "minecraft:charcoal" },
    "minecraft:chicken": { output: "minecraft:cooked_chicken" },
    "minecraft:chorus_fruit": { output: "minecraft:popped_chorus_fruit" },
    "minecraft:clay": { output: "minecraft:hardened_clay" },
    "minecraft:clay_ball": { output: "minecraft:brick" },
    "minecraft:coal_ore": { output: "minecraft:coal" },
    "minecraft:cobbled_deepslate": { output: "minecraft:deepslate" },
    "minecraft:cobblestone": { output: "minecraft:stone" },
    "minecraft:cod": { output: "minecraft:cooked_cod" },
    "minecraft:copper_axe": { output: "minecraft:copper_nugget" },
    "minecraft:copper_boots": { output: "minecraft:copper_nugget" },
    "minecraft:copper_chestplate": { output: "minecraft:copper_nugget" },
    "minecraft:copper_helmet": { output: "minecraft:copper_nugget" },
    "minecraft:copper_hoe": { output: "minecraft:copper_nugget" },
    "minecraft:copper_horse_armor": { output: "minecraft:copper_nugget" },
    "minecraft:copper_leggings": { output: "minecraft:copper_nugget" },
    "minecraft:copper_nautilus_armor": { output: "minecraft:copper_nugget" },
    "minecraft:copper_ore": { output: "minecraft:copper_ingot" },
    "minecraft:copper_pickaxe": { output: "minecraft:copper_nugget" },
    "minecraft:copper_shovel": { output: "minecraft:copper_nugget" },
    "minecraft:copper_spear": { output: "minecraft:copper_nugget" },
    "minecraft:copper_sword": { output: "minecraft:copper_nugget" },
    "minecraft:cyan_terracotta": { output: "minecraft:cyan_glazed_terracotta" },
    "minecraft:dark_oak_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:dark_oak_log": { output: "minecraft:charcoal" },
    "minecraft:dark_oak_wood": { output: "minecraft:charcoal" },
    "minecraft:deepslate_bricks": { output: "minecraft:cracked_deepslate_bricks" },
    "minecraft:deepslate_coal_ore": { output: "minecraft:coal" },
    "minecraft:deepslate_copper_ore": { output: "minecraft:copper_ingot" },
    "minecraft:deepslate_diamond_ore": { output: "minecraft:diamond" },
    "minecraft:deepslate_emerald_ore": { output: "minecraft:emerald" },
    "minecraft:deepslate_gold_ore": { output: "minecraft:gold_ingot" },
    "minecraft:deepslate_iron_ore": { output: "minecraft:iron_ingot" },
    "minecraft:deepslate_lapis_ore": { output: "minecraft:lapis_lazuli" },
    "minecraft:deepslate_redstone_ore": { output: "minecraft:redstone" },
    "minecraft:deepslate_tiles": { output: "minecraft:cracked_deepslate_tiles" },
    "minecraft:diamond_ore": { output: "minecraft:diamond" },
    "minecraft:emerald_ore": { output: "minecraft:emerald" },
    "minecraft:gold_ore": { output: "minecraft:gold_ingot" },
    "minecraft:golden_axe": { output: "minecraft:gold_nugget" },
    "minecraft:golden_boots": { output: "minecraft:gold_nugget" },
    "minecraft:golden_chestplate": { output: "minecraft:gold_nugget" },
    "minecraft:golden_helmet": { output: "minecraft:gold_nugget" },
    "minecraft:golden_hoe": { output: "minecraft:gold_nugget" },
    "minecraft:golden_horse_armor": { output: "minecraft:gold_nugget" },
    "minecraft:golden_leggings": { output: "minecraft:gold_nugget" },
    "minecraft:golden_nautilus_armor": { output: "minecraft:gold_nugget" },
    "minecraft:golden_pickaxe": { output: "minecraft:gold_nugget" },
    "minecraft:golden_shovel": { output: "minecraft:gold_nugget" },
    "minecraft:golden_spear": { output: "minecraft:gold_nugget" },
    "minecraft:golden_sword": { output: "minecraft:gold_nugget" },
    "minecraft:gray_terracotta": { output: "minecraft:gray_glazed_terracotta" },
    "minecraft:green_terracotta": { output: "minecraft:green_glazed_terracotta" },
    "minecraft:iron_axe": { output: "minecraft:iron_nugget" },
    "minecraft:iron_boots": { output: "minecraft:iron_nugget" },
    "minecraft:iron_chestplate": { output: "minecraft:iron_nugget" },
    "minecraft:iron_helmet": { output: "minecraft:iron_nugget" },
    "minecraft:iron_hoe": { output: "minecraft:iron_nugget" },
    "minecraft:iron_horse_armor": { output: "minecraft:iron_nugget" },
    "minecraft:iron_leggings": { output: "minecraft:iron_nugget" },
    "minecraft:iron_nautilus_armor": { output: "minecraft:iron_nugget" },
    "minecraft:iron_ore": { output: "minecraft:iron_ingot" },
    "minecraft:iron_pickaxe": { output: "minecraft:iron_nugget" },
    "minecraft:iron_shovel": { output: "minecraft:iron_nugget" },
    "minecraft:iron_spear": { output: "minecraft:iron_nugget" },
    "minecraft:iron_sword": { output: "minecraft:iron_nugget" },
    "minecraft:jungle_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:jungle_log": { output: "minecraft:charcoal" },
    "minecraft:jungle_wood": { output: "minecraft:charcoal" },
    "minecraft:kelp": { output: "minecraft:dried_kelp" },
    "minecraft:lapis_ore": { output: "minecraft:lapis_lazuli" },
    "minecraft:light_blue_terracotta": { output: "minecraft:light_blue_glazed_terracotta" },
    "minecraft:light_gray_terracotta": { output: "minecraft:silver_glazed_terracotta" },
    "minecraft:lime_terracotta": { output: "minecraft:lime_glazed_terracotta" },
    "minecraft:magenta_terracotta": { output: "minecraft:magenta_glazed_terracotta" },
    "minecraft:mangrove_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:mangrove_log": { output: "minecraft:charcoal" },
    "minecraft:mangrove_wood": { output: "minecraft:charcoal" },
    "minecraft:mutton": { output: "minecraft:cooked_mutton" },
    "minecraft:nether_brick": { output: "minecraft:cracked_nether_bricks" },
    "minecraft:nether_gold_ore": { output: "minecraft:gold_ingot" },
    "minecraft:netherrack": { output: "minecraft:netherbrick" },
    "minecraft:oak_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:oak_log": { output: "minecraft:charcoal" },
    "minecraft:oak_wood": { output: "minecraft:charcoal" },
    "minecraft:orange_poplar_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:orange_terracotta": { output: "minecraft:orange_glazed_terracotta" },
    "minecraft:pale_oak_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:pale_oak_log": { output: "minecraft:charcoal" },
    "minecraft:pale_oak_wood": { output: "minecraft:charcoal" },
    "minecraft:pink_terracotta": { output: "minecraft:pink_glazed_terracotta" },
    "minecraft:polished_blackstone_bricks": { output: "minecraft:cracked_polished_blackstone_bricks" },
    "minecraft:poplar_log": { output: "minecraft:charcoal" },
    "minecraft:poplar_wood": { output: "minecraft:charcoal" },
    "minecraft:porkchop": { output: "minecraft:cooked_porkchop" },
    "minecraft:potato": { output: "minecraft:baked_potato" },
    "minecraft:purple_terracotta": { output: "minecraft:purple_glazed_terracotta" },
    "minecraft:quartz_block": { output: "minecraft:smooth_quartz" },
    "minecraft:quartz_ore": { output: "minecraft:quartz" },
    "minecraft:rabbit": { output: "minecraft:cooked_rabbit" },
    "minecraft:raw_copper": { output: "minecraft:copper_ingot" },
    "minecraft:raw_gold": { output: "minecraft:gold_ingot" },
    "minecraft:raw_iron": { output: "minecraft:iron_ingot" },
    "minecraft:red_poplar_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:red_sand": { output: "minecraft:glass" },
    "minecraft:red_sandstone": { output: "minecraft:smooth_red_sandstone" },
    "minecraft:red_terracotta": { output: "minecraft:red_glazed_terracotta" },
    "minecraft:redstone_ore": { output: "minecraft:redstone" },
    "minecraft:resin_clump": { output: "minecraft:resin_brick" },
    "minecraft:salmon": { output: "minecraft:cooked_salmon" },
    "minecraft:sand": { output: "minecraft:glass" },
    "minecraft:sandstone": { output: "minecraft:smooth_sandstone" },
    "minecraft:sea_pickle": { output: "minecraft:lime_dye" },
    "minecraft:spruce_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:spruce_log": { output: "minecraft:charcoal" },
    "minecraft:spruce_wood": { output: "minecraft:charcoal" },
    "minecraft:stone": { output: "minecraft:smooth_stone" },
    "minecraft:stone_bricks": { output: "minecraft:cracked_stone_bricks" },
    "minecraft:stripped_acacia_log": { output: "minecraft:charcoal" },
    "minecraft:stripped_acacia_wood": { output: "minecraft:charcoal" },
    "minecraft:stripped_birch_log": { output: "minecraft:charcoal" },
    "minecraft:stripped_birch_wood": { output: "minecraft:charcoal" },
    "minecraft:stripped_cherry_log": { output: "minecraft:charcoal" },
    "minecraft:stripped_cherry_wood": { output: "minecraft:charcoal" },
    "minecraft:stripped_dark_oak_log": { output: "minecraft:charcoal" },
    "minecraft:stripped_dark_oak_wood": { output: "minecraft:charcoal" },
    "minecraft:stripped_jungle_log": { output: "minecraft:charcoal" },
    "minecraft:stripped_jungle_wood": { output: "minecraft:charcoal" },
    "minecraft:stripped_mangrove_log": { output: "minecraft:charcoal" },
    "minecraft:stripped_mangrove_wood": { output: "minecraft:charcoal" },
    "minecraft:stripped_oak_log": { output: "minecraft:charcoal" },
    "minecraft:stripped_oak_wood": { output: "minecraft:charcoal" },
    "minecraft:stripped_pale_oak_log": { output: "minecraft:charcoal" },
    "minecraft:stripped_pale_oak_wood": { output: "minecraft:charcoal" },
    "minecraft:stripped_poplar_log": { output: "minecraft:charcoal" },
    "minecraft:stripped_poplar_wood": { output: "minecraft:charcoal" },
    "minecraft:stripped_spruce_log": { output: "minecraft:charcoal" },
    "minecraft:stripped_spruce_wood": { output: "minecraft:charcoal" },
    "minecraft:wet_sponge": { output: "minecraft:sponge" },
    "minecraft:white_terracotta": { output: "minecraft:white_glazed_terracotta" },
    "minecraft:yellow_poplar_leaves": { output: "minecraft:leaf_litter" },
    "minecraft:yellow_terracotta": { output: "minecraft:yellow_glazed_terracotta" },
    // END vanilla furnace
};

DoriosLib.registry.registerFurnaceRecipe(furnaceRecipesRegister);

/**
 * ScriptEvent receiver: "utilitycraft:register_furnace_recipe"
 *
 * Allows other addons or scripts to dynamically add or replace furnace recipes.
 * Queue the object with `DoriosLib.registry.registerFurnaceRecipe(payload)`.
 * If the item already exists in `furnaceRecipes`, it will be replaced.
 *
 * Registration object shape:
 * ```json
 * {
 *   "minecraft:stone": { "output": "minecraft:smooth_stone" },
 *   "utilitycraft:iron_dust|minecraft:coal": { "output": "utilitycraft:raw_steel", "required": 1, "secondary_required": 1, "amount": 1 },
 *   "example:raw_metal": { "output": "example:metal_ingot" }
 * }
 * ```
 *
 * Behavior:
 * - New items are created automatically if missing.
 * - Existing items are replaced and logged individually.
 * - Only a summary log is printed when finished.
 */
system.afterEvents.scriptEventReceive.subscribe(({ id, message }) => {
    if (id !== "utilitycraft:register_furnace_recipe") return;

    try {
        const payload = JSON.parse(message);
        if (!payload || typeof payload !== "object") return;

        let added = 0;
        let replaced = 0;

        for (const [inputId, data] of Object.entries(payload)) {
            if (!data.output || typeof data.output !== "string") continue;

            if (furnaceRecipes[inputId]) {
                replaced++;
            } else {
                added++;
            }

            // Directly assign; machine will handle defaults
            furnaceRecipes[inputId] = data;
        }
    } catch (err) {
        console.warn("[UtilityCraft] Failed to parse furnace registration payload:", err);
    }
});

// ==================================================
// EXAMPLES – How to register custom furnace recipes
// ==================================================
/*
import * as DoriosLib from "DoriosLib/index.js";

// Add or replace furnace recipes through DoriosLib's world-load queue.
const newRecipes = {
    "minecraft:stone": { output: "minecraft:smooth_stone" },
    "example:raw_metal": { output: "example:metal_ingot" },
    // This one replaces an existing recipe
    "minecraft:cobblestone": { output: "minecraft:deepslate" }
};

DoriosLib.registry.registerFurnaceRecipe(newRecipes);
*/
