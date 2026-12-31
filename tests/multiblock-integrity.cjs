const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const { buildSync } = require('esbuild');

// Exercise the registered callbacks, owner lookup and deactivation together.
const bundle = buildSync({
    entryPoints: [path.resolve(__dirname, '../BP/scripts/DoriosCore/multiblock/listeners.js')],
    bundle: true, write: false, format: 'cjs', external: ['@minecraft/server'],
}).outputFiles[0].text;

function setup() {
    const events = {}, queries = [], messages = [], owners = [];
    const signal = name => ({ subscribe(fn) { events[name] = fn; } });
    const world = { afterEvents: {
        playerBreakBlock: signal('break'), blockExplode: signal('explode'),
    } };
    const dimension = {
        getEntities(query) { queries.push(query); return owners; },
    };
    const location = { x: -5, y: 65, z: 3 };
    const block = { dimension, location, typeId: 'minecraft:air' };
    const player = { sendMessage(message) { messages.push(message); } };
    // The water cleanup runs on later ticks in Bedrock.
    vm.runInNewContext(bundle, { require: () => ({ world, system: { run() {} } }) });

    function controller(x, state = 'on') {
        const bounds = { min: { x, y: 64, z: 1 }, max: { x: x + 4, y: 68, z: 5 } };
        const data = new Map([
            ['dorios:bounds', JSON.stringify(bounds)], ['dorios:state', state],
            ['dorios:rateSpeed', 100], ['nuclearData', '{"fuelStored":250}'],
        ]);
        const entity = {
            isValid: true, typeId: 'utilitycraft:nuclear_reactor', dimension,
            getComponent: () => ({ hasTypeFamily: name => name === 'dorios:multiblock' }),
            getDynamicProperty: key => data.get(key),
            setDynamicProperty: (key, value) => data.set(key, value),
            getTags: () => [], triggerEvent: event => assert.equal(event, 'utilitycraft:hide'),
        };
        owners.push(entity);
        return data;
    }
    function remove(event, tag) {
        const permutation = { getTags: () => ['dorios:machine', tag] };
        if (event === 'break') events.break({ block, player, brokenBlockPermutation: permutation });
        else events.explode({ block, explodedBlockPermutation: permutation });
    }
    return { controller, remove, queries, messages, location };
}

for (const event of ['break', 'explode']) {
    test(`${event} deactivates only the active owner of an internal component`, () => {
        const s = setup();
        const adjacent = s.controller(-4);
        const inactive = s.controller(-7, 'off');
        const owner = s.controller(-7);
        s.remove(event, 'dorios:multiblock_component');
        assert.equal(s.queries.length, 1);
        assert.equal(s.queries[0].location, s.location);
        assert.equal(s.queries[0].maxDistance, 99);
        assert.equal(s.queries[0].families[0], 'dorios:multiblock');
        assert.equal(adjacent.get('dorios:state'), 'on');
        assert.equal(inactive.get('dorios:rateSpeed'), 100);
        assert.equal(owner.get('dorios:state'), 'off');
        assert.equal(owner.get('dorios:bounds'), undefined);
        assert.equal(owner.get('dorios:rateSpeed'), 0);
        assert.equal(owner.get('nuclearData'), '{"fuelStored":250}');
        s.remove(event, 'dorios:multiblock_component');
        assert.equal(s.messages.length, event === 'break' ? 1 : 0);
    });

    test(`${event} ignores unrelated blocks and loose parts but still detects casing edges`, () => {
        const s = setup();
        const owner = s.controller(-5);
        s.remove(event, 'minecraft:stone');
        s.remove(event, 'dorios:multiblock_component_extra');
        s.remove(event, 'dorios:multiblock.controller');
        assert.equal(s.queries.length, 0);
        s.location.x = -6;
        s.remove(event, 'dorios:multiblock_component');
        assert.equal(owner.get('dorios:state'), 'on');
        s.location.x = -5;
        s.remove(event, 'dorios:multiblock.case.netherite');
        assert.equal(owner.get('dorios:state'), 'off');
    });
}
