<template>
    <div id="playerAndHighGrassWrapper">
      <img id="playerHead" class="player" :src="playerHeadImgSrc" />
      <img id="playerBody" class="player" :src="playerBodyImgSrc" />
      <img v-if="isInGrass" id="highGrass" :src="highGrassImgSrc" />
    </div>
  </template>
  
  <script>
  import standing_south from '@/assets/player/standing_south.png';
  import standing_north from '@/assets/player/standing_north.png';
  import standing_west from '@/assets/player/standing_west.png';
  import standing_east from '@/assets/player/standing_east.png';
  import walking_south from '@/assets/player/walking_south.gif';
  import walking_north from '@/assets/player/walking_north.gif';
  import walking_west from '@/assets/player/walking_west.gif';
  import walking_east from '@/assets/player/walking_east.gif';
  import high_grass_transparent from '@/assets/map/high_grass_transparent.png';
  import { mapBlockSize, blocks } from '@/globals';
  
  const headAssets = {
    standing: {
      south: standing_south,
      north: standing_north,
      west: standing_west,
      east: standing_east,
    },
    walking: {
      south: walking_south,
      north: walking_north,
      west: walking_west,
      east: walking_east,
    }
  };
  
  export default {
    name: 'Player',
    props: {
      facing: {
        type: String,
        required: true
      },
      movementType: {
        type: String,
        required: true
      },
      playerX: {
        type: Number,
        required: true
      },
      playerY: {
        type: Number,
        required: true
      }
    },
    computed: {
      playerHeadImgSrc() {
        return headAssets[this.movementType][this.facing];
      },
      playerBodyImgSrc() {
        return headAssets[this.movementType][this.facing];
      },
      playerBodyObjectPosition() {
        return `0 -${mapBlockSize / 2}px`;
      },
      isInGrass() {
        return blocks[this.playerY] && blocks[this.playerY][this.playerX] === 4;
      },
      highGrassImgSrc() {
        return high_grass_transparent;
      }
    }
  };
  </script>
  
  <style scoped>
  #playerAndHighGrassWrapper {
    position: relative;
    width: var(--map-block-size);
    height: var(--map-block-size);
  }
  
  .player {
    position: absolute;
    height: calc(var(--map-block-size) / 2);
    width: var(--map-block-size);
    object-fit: none;
    left: calc(50% - (var(--map-block-size) / 2));
  }
  
  #playerHead {
    bottom: calc(50% + (var(--map-block-size) / 4));
    object-position: 0 0;
    z-index: 32;
  }
  
  #playerBody {
    bottom: calc(50% - (var(--map-block-size) / 4));
    object-position: 0 calc(-1 * var(--map-block-size) / 2);
    z-index: 30;
  }
  
  #highGrass {
    position: absolute;
    height: var(--map-block-size);
    width: var(--map-block-size);
    bottom: 0;
    left: 0;
    z-index: 31;
  }
  </style>
  