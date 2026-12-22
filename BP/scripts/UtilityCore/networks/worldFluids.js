// @ts-check

import { BlockPermutation, system } from "@minecraft/server";
import { REGISTRATION_EVENT_IDS } from "../../DoriosLib/registry/index.js";
import { PIPE_DIRECTION_OFFSETS } from "./pipeFaces.js";
import { PLACER_ID, offsetLocation, safeGetBlock } from "./shared.js";

export const BUCKET = 1000;

/** @typedef {{type:string, block:string, sound?:string, flowing?:string}} WorldFluid */
/** @type {Map<string, WorldFluid>} */
const byType = new Map();
/** @type {Map<string, WorldFluid>} */
const byBlock = new Map();

/** @param {WorldFluid} entry */
function register(entry) {
  if (byType.has(entry.type) || byBlock.has(entry.block)) {
    throw new Error(`Duplicate world fluid ${entry.type} / ${entry.block}`);
  }
  byType.set(entry.type, entry);
  byBlock.set(entry.block, entry);
}

for (const type of ["water", "lava"]) {
  register({ type, block: `minecraft:${type}`, flowing: `minecraft:flowing_${type}`, sound: `bucket.empty_${type}` });
}

// Only the owner of a block can opt it into automatic removal and placement.
system.afterEvents.scriptEventReceive.subscribe(({ id, message }) => {
  if (id !== REGISTRATION_EVENT_IDS.WORLD_FLUID) return;
  let entries;
  try {
    entries = JSON.parse(message);
    if (!entries || typeof entries !== "object" || Array.isArray(entries)) throw new Error("Expected a fluid map");
  } catch (error) {
    console.warn("[UtilityCraft] Invalid world fluid registration", error);
    return;
  }
  for (const [type, data] of Object.entries(entries)) {
    try {
      const { block, sound } = data;
      if (!/^[a-z0-9_]+$/.test(type) || type === "empty"
        || typeof block !== "string" || !/^[a-z0-9_]+:[a-z0-9_./-]+$/.test(block)
        || (sound !== undefined && (typeof sound !== "string" || !sound.length))
        || !BlockPermutation.resolve(block).hasTag("dorios:world_fluid")) {
        throw new Error("Expected a fluid key and a source block tagged dorios:world_fluid");
      }
      register({ type, block, sound });
    } catch (error) {
      console.warn(`[UtilityCraft] Rejected world fluid ${type}`, error);
    }
  }
}, { namespaces: ["utilitycraft"] });

/** @param {import("@minecraft/server").Block} block */
export function worldSourceType(block) {
  const fluid = byBlock.get(block.typeId);
  if (fluid?.flowing && block.permutation.getState("liquid_depth") !== 0) return undefined;
  return fluid?.type;
}

/**
 * A placer only accepts the pipe behind its nozzle. Recheck the saved route
 * before writing because a rescan can lag a break or rotation by several ticks.
 * @param {import("@minecraft/server").Dimension} dimension
 * @param {import("@minecraft/server").Vector3} location
 * @param {keyof typeof PIPE_DIRECTION_OFFSETS} outlet
 * @param {{type:string, consume:(amount:number)=>number}} source
 */
export function placeWorldFluid(dimension, location, outlet, source) {
  const fluid = byType.get(source.type);
  if (!fluid || (fluid.type === "water" && dimension.id === "minecraft:nether")) return 0;
  // Filled outlets are the common idle case. Only read the placer if the
  // output can actually change.
  const target = safeGetBlock(dimension, offsetLocation(location, PIPE_DIRECTION_OFFSETS[outlet]));
  if (!target) return 0;
  if (!target.isAir) {
    if (!fluid.flowing || (target.typeId !== fluid.block && target.typeId !== fluid.flowing)) return 0;
    if (!(Number(target.permutation.getState("liquid_depth")) > 0)) return 0;
  }
  const placer = safeGetBlock(dimension, location);
  if (placer?.typeId !== PLACER_ID || placer.permutation.getState("minecraft:block_face") !== outlet
    || (placer.getRedstonePower() ?? 0) > 0) return 0;

  // A tank may delete its own entity on the last bucket. Write the output
  // first, then debit synchronously and restore the old flow if refused.
  const previous = target.permutation;
  try {
    target.setType(fluid.block);
    if (worldSourceType(target) !== source.type || source.consume(BUCKET) !== BUCKET) {
      target.setPermutation(previous);
      return 0;
    }
  } catch (error) {
    if (target.typeId === fluid.block) target.setPermutation(previous);
    console.warn("[UtilityCraft] Liquid placement failed", error);
    return 0;
  }
  if (fluid.sound) {
    try { dimension.playSound(fluid.sound, target.center()); } catch {}
  }
  return BUCKET;
}
