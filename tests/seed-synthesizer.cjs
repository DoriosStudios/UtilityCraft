const { test } = require("node:test");
const assert = require("node:assert/strict");
const ui = require("../RP/ui/recipes/seed_synthesizer.json");
const icons = require("../RP/ui/recipes/block_icons.json");
const core = require("../RP/ui/recipes/core.json");

function nativeId(row) {
    const key = row.$slot_native_item.replace(/^uc\./, "") + "@uc.recipe_slot_native_item";
    return icons[key].property_bag["#item_name"];
}

test("soil rows use native items without resolving a sibling texture variable", () => {
    const strip = ui.seed_soil_strip;
    assert.ok(!Object.values(strip).includes("$soil_texture"));
    assert.ok(strip.controls.some(row => row["soil_icon@$soil_icon_control"]));
    assert.equal(core.recipe_slot_native_item.renderer, "inventory_item_renderer");
    const rows = ui.seed_soils_category_content.controls.flatMap(row =>
        Object.entries(row).filter(([name]) => name.endsWith("@uc.seed_soil_strip")).map(([, value]) => value));
    assert.deepEqual(rows.map(nativeId), [
        "minecraft:dirt", "minecraft:grass_block", "utilitycraft:yellow_soil",
        "utilitycraft:red_soil", "utilitycraft:blue_soil", "utilitycraft:black_soil"
    ]);
    for (const row of rows) {
        assert.equal(row.$soil_icon_control, "uc.recipe_slot_item_with_native");
        assert.match(row.$slot_item_texture, /^textures\/blocks\//);
    }
    // Extension rows such as Ascendant Technology's Pink Soil supply only a texture.
    assert.equal(strip["$soil_icon_control|default"], "uc.seed_soil_texture");
    assert.equal(ui.seed_soil_texture.texture, "$soil_texture");
});

test("block tabs, plant selectors and harvests resolve registered inventory icons", () => {
    const categories = ui.seed_category_row.controls.map(row => Object.values(row)[0]);
    assert.equal(nativeId(categories[0]), "minecraft:oak_sapling");
    assert.equal(nativeId(categories.at(-1)), "utilitycraft:yellow_soil");
    const inputs = Object.assign({}, ...ui.seed_plants_plant_rows.controls.flatMap(row => Object.values(row)[0].controls));
    for (const id of ["bamboo", "kelp", "nether_wart", "sugar_cane", "sea_pickle", "cactus_flower"]) {
        if (id !== "cactus_flower") {
            const input = inputs[id + "_toggle@uc.seed_input_toggle"];
            assert.equal(input.$toggle_icon_control, "uc.recipe_toggle_native_icon");
            assert.equal(nativeId(input), "minecraft:" + id);
        }
        const source = id === "cactus_flower" ? "poppy" : id;
        const drops = Object.assign({}, ...ui["seed_" + source + "_results"].controls);
        const drop = Object.entries(drops).find(([name]) => name.startsWith(id + "_"))[1];
        assert.equal(drop.$result_item_control, "uc.recipe_result_native_icon");
        assert.equal(nativeId(drop), "minecraft:" + id);
    }
});

test("only Chorus Flower starts the chorus recipe and both drops remain available", async () => {
    const { plantsData } = await import("../BP/scripts/config/recipes/plants.js");
    assert.ok(!Object.hasOwn(plantsData, "minecraft:chorus_fruit"));
    const flower = plantsData["minecraft:chorus_flower"];
    assert.equal(flower.cost, 8000);
    assert.deepEqual(flower.bonsai.allowedSoils, ["minecraft:end_stone"]);
    assert.deepEqual(flower.drops, [
        { item: "minecraft:chorus_fruit", amount: [1, 2], chance: 1 },
        { item: "minecraft:chorus_flower", amount: 1, chance: 0.05 }
    ]);
    assert.ok(!JSON.stringify(ui).includes("seed_chorus_fruit_"));
    const strips = ui.seed_chorus_flower_results.controls.slice(0, 2).map(row => Object.values(row)[0]);
    assert.deepEqual(strips.map(row => [row.$result_item_name, row.$result_amount_text, row.$result_chance_text]), [
        ["Chorus Fruit", "x1-2", "100%%"], ["Chorus Flower", "x1", "5%%"]
    ]);
});

test("the Seed Synthesizer book has one selector and result panel per input", async () => {
    const { plantsData } = await import("../BP/scripts/config/recipes/plants.js");
    const names = [];
    for (const [key, group] of Object.entries(ui)) {
        if (!key.endsWith("_plant_rows")) continue;
        let index = 0;
        for (const row of group.controls) {
            const buttons = Object.values(row)[0].controls;
            buttons.forEach((entry, column) => {
                const button = Object.values(entry)[0];
                assert.equal(button.$toggle_index, index++);
                assert.deepEqual(button.offset, [column * 18, 0]);
                names.push(button.$toggle_control_name);
            });
        }
    }
    const inputs = Object.keys(plantsData).map(id => "seed_" + id.split(":")[1]);
    assert.deepEqual(names.sort(), inputs.map(id => id + "_recipe").sort());
    for (const id of inputs) {
        assert.equal(ui[id + "_results"].bindings[0].source_control_name, id + "_recipe");
    }
    const body = ui.seed_plants_category_content.controls.find(row => row.plant_result_views);
    const views = body.plant_result_views.controls.map(row => Object.keys(row)[0].split("@uc.")[1]);
    const rows = ui.seed_plants_plant_rows.controls.flatMap(row => Object.values(row)[0].controls);
    assert.deepEqual(views, rows.map(row => Object.values(row)[0].$toggle_control_name.replace(/_recipe$/, "_results")));
});
