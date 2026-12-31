import { world } from "@minecraft/server";
import * as Constants from "./constants.js";
import { DeactivationManager } from "./deactivationManager.js";

/**
 * Inspect the original permutation before looking for nearby controllers.
 * The block at the event location may already be air.
 * @param {import("@minecraft/server").BlockPermutation} permutation
 */
function isStructurePart(permutation) {
  return permutation.getTags().some((tag) =>
    tag === Constants.MULTIBLOCK_COMPONENT_TAG || tag.startsWith(Constants.MULTIBLOCK_CASE_TAG_PREFIX)
  );
}

world.afterEvents.playerBreakBlock.subscribe(({ brokenBlockPermutation, block, player }) => {
  if (!isStructurePart(brokenBlockPermutation)) return;
  DeactivationManager.deactivateMultiblock(block, player, { blockId: "minecraft:water" });
});

world.afterEvents.blockExplode.subscribe(({ explodedBlockPermutation, block }) => {
  if (!isStructurePart(explodedBlockPermutation)) return;
  DeactivationManager.deactivateMultiblock(block, undefined, { blockId: "minecraft:water" });
});
