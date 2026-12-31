// npm run audit:furnace [-- <bedrock-samples root>] or npm run generate:furnace [-- <root>]
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const write = args[0] === "--write";
if (write) args.shift();
const samples = resolve(args[0] ?? join(root, "../Bedrock-Encyclopedia/.cache/bedrock-samples"));
const readJson = file => JSON.parse(readFileSync(join(samples, file), "utf8"));
const version = readJson("version.json").latest.version;
if (!/^\d+(\.\d+)+$/.test(version)) throw new Error("Invalid bedrock-samples version");
const items = new Set(readJson("metadata/vanilladata_modules/mojang-items.json").data_items.map(item => item.name));

// Recipe JSON still uses legacy names and data values. The machine sees ItemStack.typeId.
const aliases = {
    "minecraft:coal:1": "minecraft:charcoal",
    "minecraft:chorus_fruit_popped": "minecraft:popped_chorus_fruit",
    "minecraft:cooked_fish": "minecraft:cooked_cod",
    "minecraft:dye:2": "minecraft:green_dye",
    "minecraft:dye:4": "minecraft:lapis_lazuli",
    "minecraft:dye:10": "minecraft:lime_dye",
    "minecraft:fish": "minecraft:cod",
    "minecraft:horsearmorgold": "minecraft:golden_horse_armor",
    "minecraft:horsearmoriron": "minecraft:iron_horse_armor",
    "minecraft:muttonCooked": "minecraft:cooked_mutton",
    "minecraft:muttonRaw": "minecraft:mutton",
};

function typeId(value, file) {
    const id = typeof value === "string" ? value : value.item;
    const key = value.data ? `${id}:${value.data}` : id?.replace(/:0$/, "");
    const resolved = aliases[key] ?? key;
    if (!items.has(resolved) || !/^minecraft:[a-z0-9_]+$/.test(resolved) || (value.count ?? 1) !== 1) {
        throw new Error(`${file}: unsupported furnace item ${JSON.stringify(value)}`);
    }
    return resolved;
}

// Overworld logs, wood and both stripped variants. Nether stems and hyphae do not burn.
const logs = [...items].filter(id => /^minecraft:[a-z0-9_]+_(log|wood)$/.test(id));
const vanilla = new Map();
const directory = "behavior_pack/recipes";
let active = 0;
for (const file of readdirSync(join(samples, directory), { recursive: true })) {
    if (!file.endsWith(".json")) continue;
    const recipe = readJson(join(directory, file))["minecraft:recipe_furnace"];
    if (!recipe?.tags.includes("furnace") || recipe.tags.includes("deprecated")) continue;
    active++;
    const inputs = recipe.input.tag === "minecraft:logs_that_burn" ? logs : [typeId(recipe.input, file)];
    const output = typeId(recipe.output, file);
    for (const input of inputs) {
        if (vanilla.has(input) && vanilla.get(input) !== output) {
            throw new Error(`${file}: conflicting furnace outputs for ${input}`);
        }
        vanilla.set(input, output);
    }
}
if (!active || !logs.length || (version === "1.26.70.3" && (active !== 134 || logs.length !== 40 || vanilla.size !== 163))) {
    throw new Error(`Incomplete Bedrock ${version} source: ${active} recipes, ${logs.length} logs/wood`);
}

// Keep the data inline: Bedrock Encyclopedia evaluates this registry without module imports.
const target = join(root, "BP/scripts/config/recipes/furnace.js");
const source = readFileSync(target, "utf8");
const start = source.indexOf("    // BEGIN vanilla furnace");
const end = source.indexOf("    // END vanilla furnace", start);
if (start < 0 || end < 0) throw new Error("Missing vanilla furnace markers");
const lines = [
    `    // BEGIN vanilla furnace (Mojang bedrock-samples ${version}, npm run generate:furnace)`,
    ...[...vanilla.keys()].sort().map(input => `    "${input}": { output: "${vanilla.get(input)}" },`),
    "",
];
const updated = source.slice(0, start) + lines.join(source.includes("\r\n") ? "\r\n" : "\n") + source.slice(end);
const registryStart = updated.indexOf("const furnaceRecipesRegister =");
const registryEnd = updated.indexOf("DoriosLib.registry.registerFurnaceRecipe(furnaceRecipesRegister);");
if (registryStart < 0 || registryEnd < registryStart) throw new Error("Missing furnace registry markers");
const registry = runInNewContext(updated.slice(registryStart, registryEnd) + "\nfurnaceRecipesRegister", {}, { timeout: 2000 });
for (const [input, output] of vanilla) {
    const recipe = registry[input];
    if (recipe?.output !== output || (recipe.required ?? 1) !== 1 || (recipe.amount ?? 1) !== 1) {
        throw new Error(`Expected 1 ${input} -> 1 ${output} in the final registry`);
    }
}
if (source !== updated) {
    if (!write) throw new Error("Vanilla furnace recipes are out of date. Run npm run generate:furnace.");
    writeFileSync(target, updated);
}
console.log(`Bedrock ${version}: ${active} furnace recipes, ${vanilla.size} unique inputs, ${Object.keys(registry).length} total including add-ons.`);
