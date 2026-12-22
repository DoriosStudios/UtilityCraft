const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { transformSync } = require("esbuild");

const scripts = path.join(__dirname, "../BP/scripts");
const compiled = new Map();
const matter = "utilitycraft:dark_matter_liquid";
const air = "minecraft:air";
const face = "minecraft:block_face";
const key = ({ x, y, z }) => [x, y, z].join(",");

// Run the real registrar, route scan, exporter tick, storage and transfer code.
// Only the engine, unrelated UI and machine configuration are substituted.
function setup(direction = "east", properties = new Map()) {
  const blocks = new Map(), scores = new Map(), events = {}, warnings = [];
  const signal = name => ({ subscribe(fn) { events[name] = fn; } });
  const world = {
    afterEvents: { worldLoad: signal("load") },
    getDynamicProperty: k => properties.get(k),
    setDynamicProperty: (k, v) => properties.set(k, v),
    scoreboard: { getObjective: id => ({
      getScore: e => scores.get(e + id),
      setScore: (e, n) => scores.set(e + id, n),
      addScore: (e, n) => scores.set(e + id, (scores.get(e + id) || 0) + n),
    }) },
  };
  const system = {
    beforeEvents: { startup: signal("startup") },
    afterEvents: { scriptEventReceive: signal("receive") },
    run: fn => fn(), sendScriptEvent: (id, message) => events.receive({ id, message }),
  };
  const overrides = {
    "@minecraft/server": { system, world, BlockPermutation: {
      resolve: id => ({ hasTag: tag => tag === "dorios:world_fluid" && id === matter }),
    } },
    "@minecraft/server-ui": {}, "DoriosLib/index.js": { text: {} },
    "DoriosLib/constants/index.js": {}, "DoriosLib/containers/index.js": {},
    "DoriosLib/text/index.js": {}, "DoriosLib/linkNodes/index.js": { isLinkNode: () => false },
    "DoriosLib/containers/ioFaceState.js": { isIOFaceDisabled: () => false },
    "DoriosCore/machinery/outputTracker.js": {},
    "DoriosCore/interfaces/fluidIO.js": {
      FLUID_CONTAINER_FAMILY: "dorios:fluid_container", getFluidConfigRevision: () => 0,
      getInputFluidIndices: e => e.inputs, getOutputFluidIndices: e => e.outputs,
    },
    "UtilityCore/upgradeable.js": { getPersistentUpgradeLevel: (b, id) => b[id] || 0 },
  };
  const cache = new Map();
  const context = vm.createContext({ worldLoaded: true, console: { warn: (...args) => warnings.push(args) } });
  function load(id) {
    if (overrides[id]) return overrides[id];
    if (cache.has(id)) return cache.get(id).exports;
    const module = { exports: {} };
    cache.set(id, module);
    if (!compiled.has(id)) {
      const code = transformSync(fs.readFileSync(path.join(scripts, id), "utf8"), { format: "cjs" }).code;
      compiled.set(id, new vm.Script("(function(module, require) {" + code + "})", { filename: id }));
    }
    compiled.get(id).runInContext(context)(module, name => load(name.startsWith(".")
      ? path.posix.join(path.posix.dirname(id), name) : name));
    return module.exports;
  }
  const network = load("UtilityCore/networks/fluids.js");
  const shared = load("UtilityCore/networks/shared.js");
  const pipes = load("UtilityCore/networks/pipeFaces.js");
  const registry = load("DoriosLib/registry/index.js");
  const { FluidStorage } = load("DoriosCore/machinery/fluidStorage.js");
  shared.networkRegistrar.install();
  let extractor;
  events.startup({ blockComponentRegistry: { registerCustomComponent(id, component) {
    if (id === "utilitycraft:fluid_extractor") extractor = component;
  } } });
  events.load();
  const calls = { blocks: 0, entities: 0, sounds: 0 };
  const dimension = {
    id: "minecraft:overworld",
    getBlock(p) { calls.blocks++; return blocks.get(key(p)); },
    getEntitiesAtBlockLocation(p) { calls.entities++; return blocks.get(key(p))?.entities || []; },
    playSound() { calls.sounds++; },
  };
  const axis = pipes.PIPE_DIRECTION_OFFSETS[direction];
  const pos = n => ({ x: n * axis.x, y: n * axis.y, z: n * axis.z });
  function permutation(typeId, states) {
    return { typeId, getState: id => states[id],
      withState: (id, v) => permutation(typeId, { ...states, [id]: v }) };
  }
  function block(location, id, tags = []) {
    const b = { location, dimension, tags, entities: [], power: 0, writes: 0,
      get typeId() { return this.permutation.typeId; },
      get isAir() { return this.typeId === air; },
      hasTag: tag => tags.includes(tag), getTags: () => tags, center: () => location,
      getRedstonePower() { return this.power; },
      setPermutation(p) { this.permutation = p; this.writes++; },
      setType(typeId) { this.setPermutation(permutation(typeId, { liquid_depth: 0 })); },
      state(k, v) { this.permutation = this.permutation.withState(k, v); },
      permutation: permutation(id, { [face]: direction, liquid_depth: 0 }),
    };
    blocks.set(key(location), b);
    return b;
  }
  function storage(b, type, amount, cap = 8000, index = 0) {
    const tags = new Set();
    const entity = b.entities[0] ?? {
      dimension, location: b.location, scoreboardIdentity: key(b.location), isValid: true,
      getTags: () => [...tags], hasTag: t => tags.has(t), addTag: t => tags.add(t), removeTag: t => tags.delete(t),
      getComponent: () => ({ hasTypeFamily: t => t === "dorios:fluid_container" }),
      inputs: [], outputs: [],
    };
    entity.inputs.push(index);
    entity.outputs.push(index);
    b.entities = [entity];
    FluidStorage.initializeObjectives(index);
    const s = new FluidStorage(entity, index);
    s.setCap(cap);
    s.setType(type);
    s.set(amount);
    return s;
  }
  const pipeTags = ["dorios:fluid", "dorios:isTube", "dorios:color.blue"];
  const source = block(pos(-1), "utilitycraft:machine", ["dorios:fluid"]);
  const pump = block(pos(0), "utilitycraft:fluid_extractor_blue", [...pipeTags, "dorios:isExporter"]);
  const pipe = block(pos(1), "utilitycraft:fluid_pipe_blue", pipeTags);
  const placer = block(pos(2), shared.PLACER_ID, ["dorios:fluid"]);
  const output = block(pos(3), air);
  async function scan() {
    shared.updateEndpointGeometry(pump);
    shared.updateGeometry(pipe);
    await network.rescanFluidNetwork(pump.location, dimension);
  }
  return { pump, source, pipe, placer, output, storage, scan, network, calls, dimension, block, blocks,
    register: registry.registerWorldFluid, properties, warnings, tick: () => extractor.onTick({ block: pump, dimension }) };
}

test("six physical orientations, colored pipes and persisted routes", async () => {
  for (const dir of ["north", "south", "east", "west", "up", "down"]) {
    const initial = setup(dir);
    await initial.scan();
    const r = setup(dir, initial.properties);
    const s = r.storage(r.source, "water", 2200);
    r.tick();
    r.tick();
    assert.equal(r.output.typeId, "minecraft:water", dir);
    assert.equal(s.get(), 1200);
    assert.equal(r.calls.sounds, 1);
    assert.equal(r.calls.entities, 1); // source only, never search for a placer entity
  }
});

test("wrong face, stale route, unloaded output, redstone, Nether and occupied output", async () => {
  const r = setup();
  const s = r.storage(r.source, "water", 5000);
  r.placer.state(face, "up");
  await r.scan();
  assert.equal(r.pipe.permutation.getState("utilitycraft:east"), false);
  r.tick();
  assert.equal(r.calls.entities, 0);
  r.placer.state(face, "east");
  await r.scan();
  r.placer.power = 15; r.tick(); r.placer.power = 0;
  r.dimension.id = "minecraft:nether"; await r.scan(); r.tick();
  r.dimension.id = "minecraft:overworld";
  r.placer.state(face, "down"); r.tick(); r.placer.state(face, "east");
  r.blocks.delete(key(r.output.location)); r.tick();
  r.blocks.set(key(r.output.location), r.output);
  for (const id of ["minecraft:stone", "minecraft:lava", "minecraft:water", "minecraft:flowing_water"]) {
    r.output.setType(id); r.tick(); assert.equal(r.output.typeId, id);
  }
  assert.equal(s.get(), 5000);
  r.output.state("liquid_depth", 3); r.tick();
  assert.equal(s.get(), 4000);
  assert.equal(r.output.typeId, "minecraft:water");
  assert.equal(r.output.permutation.getState("liquid_depth"), 0);
  r.placer.setType(air); r.output.setType(air); r.tick();
  assert.equal(s.get(), 4000);
});

test("late registration, collisions, unsupported fluids, insufficient volume and filters", async () => {
  const r = setup();
  const s = r.storage(r.source, "dark_matter", 1000);
  await r.scan();
  r.tick();
  assert.equal(s.get(), 1000);
  r.register({ water: { block: matter }, invalid: { block: "minecraft:stone" }, dark_matter: { block: matter } });
  r.register({ duplicate: { block: matter } });
  assert.equal(r.warnings.length, 3);
  s.set(999); r.tick(); assert.equal(r.output.typeId, air);
  s.set(1000);
  r.pump["utilitycraft:filter"] = 1;
  r.network.applyFluidExtractorCopyConfig(r.pump, { filter: { mode: "whitelist", fluids: ["lava"] } });
  r.tick(); assert.equal(s.get(), 1000);
  r.network.applyFluidExtractorCopyConfig(r.pump, { filter: { mode: "whitelist", fluids: ["dark_matter"] } });
  r.tick(); assert.equal(s.get(), 0); assert.equal(r.output.typeId, matter);
});

test("world to world, source-only extraction and failed writes roll back", async () => {
  const r = setup();
  r.register({ dark_matter: { block: matter } });
  await r.scan();
  r.source.setType("minecraft:water"); r.source.state("liquid_depth", 2); r.tick();
  assert.equal(r.output.typeId, air);
  r.source.setType(matter);
  const set = r.source.setType;
  r.source.setType = () => { throw Error("source unavailable"); };
  r.tick(); assert.equal(r.output.typeId, air);
  r.source.setType = set;
  const place = r.output.setType;
  r.output.setType = () => { throw Error("output unavailable"); };
  r.tick(); assert.equal(r.source.typeId, matter);
  r.output.setType = place;
  r.tick(); assert.equal(r.source.typeId, air); assert.equal(r.output.typeId, matter);
});

test("exact Dark Matter extraction across indices and rollback when removal fails", async () => {
  const r = setup();
  r.register({ dark_matter: { block: matter } });
  r.source.setType(matter);
  r.placer.setType("utilitycraft:machine");
  const first = r.storage(r.placer, "empty", 0, 500);
  const second = r.storage(r.placer, "empty", 0, 499, 1);
  await r.scan();
  r.tick(); assert.equal(first.get(), 0); assert.equal(r.source.typeId, matter);
  second.setCap(500);
  const set = r.source.setType;
  r.source.setType = () => { throw Error("source unavailable"); };
  r.tick(); assert.equal(first.get(), 0); assert.equal(second.get(), 0);
  assert.equal(first.getType(), "empty");
  r.source.setType = set;
  r.tick(); assert.equal(first.get(), 500); assert.equal(second.get(), 500);
  assert.equal(second.getType(), "dark_matter"); assert.equal(r.source.typeId, air);
});

test("crucible levels are batched and a placer needs all four", async () => {
  const r = setup();
  r.source.setType("utilitycraft:crucible");
  r.source.state("utilitycraft:lava", 3);
  await r.scan();
  r.tick(); assert.equal(r.output.typeId, air);
  r.source.state("utilitycraft:lava", 4); r.tick();
  assert.equal(r.source.permutation.getState("utilitycraft:lava"), 0);
  assert.equal(r.output.typeId, "minecraft:lava");
  r.source.state("utilitycraft:lava", 4);
  r.placer.setType("utilitycraft:machine");
  const s = r.storage(r.placer, "empty", 0, 810);
  await r.scan();
  const before = r.source.writes;
  r.tick(); assert.equal(s.get(), 750);
  assert.equal(r.source.writes - before, 1);
  assert.equal(r.source.permutation.getState("utilitycraft:lava"), 1);
});

test("ordinary routes keep cached container access, mixed routes share one budget", async () => {
  const r = setup();
  const s = r.storage(r.source, "lava", 8000);
  const tank = r.block({ x: 0, y: 1, z: 0 }, "utilitycraft:machine", ["dorios:fluid"]);
  const dest = r.storage(tank, "empty", 0);
  await r.scan();
  r.tick(); assert.equal(dest.get(), 4000); assert.equal(r.output.typeId, air);
  r.network.applyFluidExtractorCopyConfig(r.pump, { mode: "farthest" });
  r.tick(); assert.equal(dest.get(), 7000); assert.equal(r.output.typeId, "minecraft:lava");
  assert.equal(s.get(), 0);
  r.placer.tags.length = 0;
  await r.scan();
  s.set(8000); dest.set(0); r.tick();
  const before = { ...r.calls };
  r.tick(); assert.equal(dest.get(), 8000); assert.deepEqual(r.calls, before);
});

test("an empty source tank can refill without a topology change", async () => {
  const r = setup();
  r.source.setType("utilitycraft:basic_fluid_tank");
  await r.scan();
  r.tick();
  const s = r.storage(r.source, "water", 1000);
  r.tick();
  assert.equal(s.get(), 0);
  assert.equal(r.output.typeId, "minecraft:water");
  r.output.setType(air);
  s.entity.isValid = false;
  r.source.entities = [];
  r.tick();
  const next = r.storage(r.source, "lava", 1000);
  r.tick();
  assert.equal(next.get(), 0);
  assert.equal(r.output.typeId, "minecraft:lava");
});

test("round robin, infinite storage and blocked outlets", async () => {
  const r = setup();
  const s = r.storage(r.source, "lava", 1000);
  const second = r.block({ x: 0, y: 1, z: 0 }, r.placer.typeId, ["dorios:fluid"]);
  second.state(face, "up");
  const top = r.block({ x: 0, y: 2, z: 0 }, air);
  await r.scan();
  r.network.applyFluidExtractorCopyConfig(r.pump, { mode: "round" });
  r.tick(); assert.equal(top.typeId, "minecraft:lava"); assert.equal(r.output.typeId, air);
  top.setType(air); s.set(1000);
  r.tick(); assert.equal(top.typeId, air); assert.equal(r.output.typeId, "minecraft:lava");
  s.set(8000); s.entity.addTag("dorios:infinite_storage");
  r.tick(); assert.equal(top.typeId, "minecraft:lava"); assert.equal(s.get(), 8000);
  const before = { ...r.calls };
  for (let i = 0; i < 100; i++) r.tick();
  assert.equal(r.calls.blocks - before.blocks, 200);
  assert.equal(r.calls.entities, before.entities);
  assert.equal(r.calls.sounds, before.sounds);
});
