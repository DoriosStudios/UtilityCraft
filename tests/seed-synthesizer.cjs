const { test } = require("node:test");
const assert = require("node:assert/strict");
const ui = require("../RP/ui/recipes/seed_synthesizer.json");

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
