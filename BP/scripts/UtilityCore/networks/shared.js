// @ts-check

import { createRegistrar } from "../../DoriosLib/registry/index.js";
import * as DoriosContainer from "../../DoriosLib/containers/index.js";
import {
  OPPOSITE_DIRECTIONS,
  PIPE_DIRECTION_OFFSETS,
  PIPE_NETWORK_TAGS,
  getConnectionStateDirection,
  isPipeFaceDisabled,
} from "./pipeFaces.js";

export { OPPOSITE_DIRECTIONS } from "./pipeFaces.js";

/** @typedef {import("@minecraft/server").Block} Block */
/** @typedef {import("@minecraft/server").Vector3} Vector3 */
/** @typedef {import("../../DoriosLib/containers/config.js").ContainerFace} ContainerFace */

export const NETWORK_OFFSETS = [
  { x: 1, y: 0, z: 0 },
  { x: -1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 },
  { x: 0, y: -1, z: 0 },
  { x: 0, y: 0, z: 1 },
  { x: 0, y: 0, z: -1 },
];

/**
 * Physical location offset selected by the exporter's/importer's
 * `minecraft:block_face` state. This preserves UtilityCraft's established
 * block orientation semantics.
 */
export const BLOCK_FACE_OFFSETS = {
  down: { x: 0, y: 1, z: 0 },
  up: { x: 0, y: -1, z: 0 },
  south: { x: 0, y: 0, z: -1 },
  north: { x: 0, y: 0, z: 1 },
  east: { x: -1, y: 0, z: 0 },
  west: { x: 1, y: 0, z: 0 },
};

export const DIRECTION_OFFSETS = {
  north: { x: 0, y: 0, z: 1 },
  south: { x: 0, y: 0, z: -1 },
  east: { x: 1, y: 0, z: 0 },
  west: { x: -1, y: 0, z: 0 },
  up: { x: 0, y: 1, z: 0 },
  down: { x: 0, y: -1, z: 0 },
};

/** Shared UtilityCraft component registrar installed by the network listener. */
export const networkRegistrar = createRegistrar("utilitycraft");
export const PLACER_ID = "utilitycraft:fluid_placer";

/** @param {Vector3} location @param {Vector3} offset */
export function offsetLocation(location, offset) {
  return {
    x: location.x + offset.x,
    y: location.y + offset.y,
    z: location.z + offset.z,
  };
}

/**
 * Reads a block without allowing an out-of-bounds or unloaded position to
 * abort a complete network rebuild.
 *
 * @param {import("@minecraft/server").Dimension} dimension
 * @param {Vector3} location
 * @returns {Block|undefined}
 */
export function safeGetBlock(dimension, location) {
  try {
    return dimension.getBlock(location);
  } catch {
    return undefined;
  }
}

/**
 * @param {Vector3} offset
 * @returns {ContainerFace|undefined}
 */
export function directionFromOffset(offset) {
  for (const [direction, candidate] of Object.entries(DIRECTION_OFFSETS)) {
    if (candidate.x === offset.x && candidate.y === offset.y && candidate.z === offset.z) {
      return /** @type {ContainerFace} */ (direction);
    }
  }
  return undefined;
}

/**
 * Returns the face of a neighboring container touched by a network node.
 *
 * @param {Vector3} nodeToContainerOffset
 * @returns {ContainerFace|undefined}
 */
export function getContainerFace(nodeToContainerOffset) {
  const direction = directionFromOffset(nodeToContainerOffset);
  return direction
    ? /** @type {ContainerFace} */ (OPPOSITE_DIRECTIONS[direction])
    : undefined;
}

/**
 * @param {Block} block
 * @returns {{location:Vector3, face:ContainerFace}|undefined}
 */
export function getAttachedContainerEndpoint(block) {
  const blockFace = block?.permutation?.getState("minecraft:block_face");
  const offset = BLOCK_FACE_OFFSETS[blockFace];
  const face = offset ? getContainerFace(offset) : undefined;
  if (!offset || !face) return undefined;
  return { location: offsetLocation(block.location, offset), face };
}

/** @param {Block} block */
export function isItemNetworkBlock(block) {
  return Boolean(block?.hasTag("dorios:item") && (
    block.hasTag("dorios:isTube")
    || block.hasTag("dorios:isExporter")
    || block.hasTag("dorios:isImporter")
  ));
}

/**
 * @param {Block} block
 * @param {string} colorTag
 */
export function isMatchingNetworkColor(block, colorTag) {
  return Boolean(block?.hasTag(colorTag));
}

/** @param {Block} block */
export function getNetworkColor(block) {
  for (const tag of block?.getTags?.() ?? []) {
    if (tag.startsWith("dorios:color.")) return tag;
  }
  return "dorios:color.default";
}

/**
 * Whether any supported resource connects to this neighbor. The physical
 * arms are shared by every resource, so a single-channel refresh must not
 * erase connections used by another channel.
 *
 * @param {Block|undefined} neighbor
 * @param {string[]} networkTags
 * @param {string[]} colorTags
 * @param {keyof typeof PIPE_DIRECTION_OFFSETS} direction
 */
function hasVisualConnection(neighbor, networkTags, colorTags, direction) {
  if (!neighbor) return false;
  if (networkTags.some(tag => neighbor.hasTag(tag))) {
    if (neighbor.typeId === PLACER_ID) return neighbor.permutation.getState("minecraft:block_face") === direction;
    return !neighbor.hasTag("dorios:isTube")
      || colorTags.some(tag => neighbor.hasTag(tag));
  }
  // Item pipes also connect to containers without network tags, such as chests.
  return networkTags.includes("dorios:item") && Boolean(
    DoriosContainer.resolve(neighbor)
    ?? DoriosContainer.resolveAt(neighbor.dimension, neighbor.location)
  );
}

/**
 * Updates the six physical arms using the union of supported resources.
 *
 * @param {Block} block
 */
export function updateGeometry(block) {
  if (!block?.permutation || !block?.dimension) return;

  let permutation = block.permutation;
  const networkTags = PIPE_NETWORK_TAGS.filter(tag => block.hasTag(tag));
  const colorTags = block.getTags().filter(tag => tag.startsWith("dorios:color."));

  for (const [rawDirection, offset] of Object.entries(PIPE_DIRECTION_OFFSETS)) {
    const direction = /** @type {keyof typeof PIPE_DIRECTION_OFFSETS} */ (rawDirection);
    const neighbor = safeGetBlock(block.dimension, offsetLocation(block.location, offset));
    let shouldConnect = hasVisualConnection(neighbor, networkTags, colorTags, direction);

    if (shouldConnect && neighbor && (
      isPipeFaceDisabled(block, direction)
      || isPipeFaceDisabled(neighbor, OPPOSITE_DIRECTIONS[direction])
    )) shouldConnect = false;

    const stateId = `utilitycraft:${direction}`;
    if (permutation.getState(stateId) !== shouldConnect) {
      try {
        permutation = permutation.withState(stateId, shouldConnect);
      } catch {}
    }
  }

  if (permutation !== block.permutation) block.setPermutation(permutation);
}

/**
 * Combines supported resources for exporter/importer geometry while preserving
 * the established visual rotation map used by their models.
 *
 * @param {Block} block
 */
export function updateEndpointGeometry(block) {
  if (!block?.permutation || !block?.dimension) return;
  const networkTags = PIPE_NETWORK_TAGS.filter(tag => block.hasTag(tag));
  const colorTags = block.getTags().filter(tag => tag.startsWith("dorios:color."));
  let permutation = block.permutation;

  for (const [rawDirection, offset] of Object.entries(PIPE_DIRECTION_OFFSETS)) {
    const direction = /** @type {keyof typeof PIPE_DIRECTION_OFFSETS} */ (rawDirection);
    const visualDirection = getConnectionStateDirection(block, direction);
    const neighbor = safeGetBlock(block.dimension, offsetLocation(block.location, offset));
    let shouldConnect = hasVisualConnection(neighbor, networkTags, colorTags, direction);
    if (shouldConnect && neighbor && (
      isPipeFaceDisabled(block, direction)
      || isPipeFaceDisabled(neighbor, OPPOSITE_DIRECTIONS[direction])
    )) shouldConnect = false;

    try {
      permutation = permutation.withState(`utilitycraft:${visualDirection}`, shouldConnect);
    } catch {}
  }

  block.setPermutation(permutation);
}
