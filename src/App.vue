<template>
  <div id="app">
    <div id="gameContainer">
      <ControlsFrame
        @onButtonA="handleButtonA"
        @onButtonB="handleButtonB"
        @onButtonMenu="handleButtonMenu"
        @onMovementUp="handleMovementUp"
        @onMovementDown="handleMovementDown"
        @onMovementLeft="handleMovementLeft"
        @onMovementRight="handleMovementRight"
      />
      <Map
        :playerX="playerX"
        :playerY="playerY"
        @onStartedMoving="handleStartedMoving"
        @onFinishedMoving="handleFinishedMoving"
        @onEnteredGrass="handleEnteredGrass"
        @onExitedGrass="handleExitedGrass"
      />
      <Player 
        :playerX="playerX" 
        :playerY="playerY" 
        :facing="facingDirection" 
        :movementType="movementType"
      />
      <Menu
        v-if="isMenuOpen"
        :state="menuState"
        :selectorPos="selectorPos"
        @closeMenu="toggleMenu"
        @saveGame="saveGame"
        @changeSelectorPos="changeSelectorPos"
        @selectMenuOption="handleSelectMenuOption"
      />
      <Pokedex
        v-if="isInPokedex"
        :numberOfOwnedPokemons="numberOfOwnedPokemons"
        :numberOfSeenPokemons="numberOfSeenPokemons"
        :pokemonsInfo="pokemonsInfo"
        @closePokedex="togglePokedex"
      />
      <WildEncounter
        v-if="isInWildEncounter"
        :state="wildEncounterState"
        :selectorPos="selectorPos"
        :pokemonId="currentWildPokemonId"
        :isPokemonOwned="isCurrentWildPokemonOwned"
        @exitWildEncounter="exitWildEncounter"
        @pokemonSeen="updatePokemonRegister"
        @pokemonCaught="markPokemonAsCaught"
      />
      <div v-if="wildEncounterState === 'RUNNING_AWAY'">
        Got away safely!
      </div>
    </div>
  </div>
</template>

<script>
import ControlsFrame from './base_components/ControlsFrame.vue';
import Map from './base_components/Map.vue';
import Player from './base_components/Player.vue';
import Menu from './base_components/Menu.vue';
import Pokedex from './base_components/Pokedex.vue';
import WildEncounter from './base_components/WildEncounter.vue';
import { blocks, isBlockWalkable, pokemonNames } from './globals';
import { API_URL } from '../config';

export default {
  name: 'App',
  components: {
    ControlsFrame,
    Map,
    Player,
    Menu,
    Pokedex,
    WildEncounter
  },
  data() {
    return {
      playerX: 0,
      playerY: 0,
      facingDirection: 'south',
      movementType: 'standing',
      isMenuOpen: false,
      menuState: 'START',
      selectorPos: 0,
      isSaving: false,
      isInWildEncounter: false,
      isInPokedex: false,
      isMoving: false,
      pokemonRegister: {},
      currentWildPokemonId: null,
      wildEncounterState: 'START',
      movementInterval: null,
      moveDelay: 30,
    };
  },
  computed: {
    numberOfOwnedPokemons() {
      return Object.values(this.pokemonRegister).filter(pokemon => pokemon.owned).length;
    },
    numberOfSeenPokemons() {
      return Object.keys(this.pokemonRegister).length;
    },
    pokemonsInfo() {
      return Object.entries(this.pokemonRegister).map(([id, data]) => ({
        id,
        ...data,
        name: pokemonNames[id] ? pokemonNames[id].name : 'UNKNOWN'
      }));
    },
    isCurrentWildPokemonOwned() {
      return !!(this.currentWildPokemonId && this.pokemonRegister[this.currentWildPokemonId]?.owned);
    }
  },
  methods: {
    handleButtonA(isPressed) {
      if (isPressed) {
        if (this.isMenuOpen) {
          this.handleSelectMenuOption(this.selectorPos);
        } else if (this.isInWildEncounter) {
          this.advanceWildEncounter();
        } else if (this.isFacingSign()) {
          this.handleUnknownStatus();
        }
      }
    },
    handleButtonB(isPressed) {
      if (isPressed) {
        if (this.isInPokedex) {
          this.togglePokedex();
        } else if (this.isMenuOpen) {
          this.toggleMenu();
        } else if (this.isInWildEncounter) {
          this.advanceWildEncounter();
        }
      }
    },
    handleButtonMenu(isPressed) {
      if (isPressed && !this.isInRestrictedState()) {
        this.toggleMenu();
      }
    },
    handleMovementUp(isPressed) {
      this.handleMovement(isPressed, 'up');
    },
    handleMovementDown(isPressed) {
      this.handleMovement(isPressed, 'down');
    },
    handleMovementLeft(isPressed) {
      this.handleMovement(isPressed, 'left');
    },
    handleMovementRight(isPressed) {
      this.handleMovement(isPressed, 'right');
    },
    handleMovement(isPressed, direction) {
      if (isPressed) {
        if (this.isInWildEncounter) {
          this.changeWildEncounterSelector(direction);
        } else if (this.isMenuOpen) {
          this.changeSelectorPos(direction === 'up' ? -1 : 1);
        } else {
          this.startMoving(direction);
        }
      } else {
        this.stopMoving();
      }
    },
    startMoving(direction) {
      if (this.movementInterval) {
        return;
      }
      this.movePlayer(direction);
      this.movementInterval = setInterval(() => {
        this.movePlayer(direction);
      }, this.moveDelay);
    },
    stopMoving() {
      clearInterval(this.movementInterval);
      this.movementInterval = null;
      this.movementType = 'standing';
    },
    movePlayer(direction) {
      if (this.isMenuOpen || this.isInWildEncounter || this.isInPokedex || this.isMoving) {
        return;
      }

      let newX = this.playerX;
      let newY = this.playerY;

      switch (direction) {
        case 'up':
          newY--;
          this.facingDirection = 'north';
          break;
        case 'down':
          newY++;
          this.facingDirection = 'south';
          break;
        case 'left':
          newX--;
          this.facingDirection = 'west';
          break;
        case 'right':
          newX++;
          this.facingDirection = 'east';
          break;
      }

      if (
        newX < 0 || 
        newX >= blocks[0].length || 
        newY < 0 || 
        newY >= blocks.length || 
        !isBlockWalkable[blocks[newY][newX]]
      ) {
        return;
      }

      const isEnteringGrass = blocks[newY][newX] === 4;
      this.isPlayerInGrass = isEnteringGrass;

      this.playerX = newX;
      this.playerY = newY;
      this.movementType = 'walking';
    },
    handleStartedMoving() {
      this.isMoving = true;
      this.movementType = 'walking';
    },
    handleFinishedMoving() {
      this.isMoving = false;
      this.movementType = 'standing';
    },
    handleEnteredGrass() {
      if (this.isInWildEncounter) return;

      fetch(`${API_URL}/enter_grass`)
        .then(response => response.json())
        .then(data => {
          if (data.message === 'Encuentro salvaje ocurrió') {
            this.enterWildEncounter();
          }
        })
        .catch(error => console.error('Error entering grass:', error));
    },
    handleExitedGrass() {
      if (this.isInWildEncounter) return;

      fetch(`${API_URL}/leave_grass`)
        .catch(error => console.error('Error leaving grass:', error));
    },
    toggleMenu() {
      this.isMenuOpen = !this.isMenuOpen;
      this.menuState = 'START';
      this.selectorPos = 0;
      if (this.isMenuOpen) {
        this.movementType = 'standing';
      }
    },
    togglePokedex() {
      this.isInPokedex = !this.isInPokedex;
      if (!this.isInPokedex) {
        this.movementType = 'standing';
      }
    },
    isInRestrictedState() {
      return this.isInWildEncounter || this.isSaving || this.isInPokedex;
    },
    enterWildEncounter() {
      this.isInWildEncounter = true;
      const randomValue = Math.floor(Math.random() * 10);
      this.currentWildPokemonId = randomValue < 5 ? 16 : 19;
      this.wildEncounterState = 'START';
      this.updatePokemonRegister(this.currentWildPokemonId);
    },
    exitWildEncounter() {
      this.isInWildEncounter = false;
      this.wildEncounterState = 'START';
    },
    advanceWildEncounter() {
      if (this.wildEncounterState === 'START') {
        this.wildEncounterState = 'MAIN';
      } else if (this.wildEncounterState === 'MAIN') {
        if (this.selectorPos === 0) {
          this.wildEncounterState = 'CATCHING';
          this.capturePokemon();
        } else if (this.selectorPos === 1) {
          this.wildEncounterState = 'RUNNING_AWAY';
          setTimeout(() => {
            this.exitWildEncounter();
          }, 2000);
        }
      } else if (this.wildEncounterState === 'CATCHING') {
        this.wildEncounterState = 'CAUGHT';
      } else if (this.wildEncounterState === 'CAUGHT') {
        this.exitWildEncounter();
      }
    },
    updatePokemonRegister(pokemonId) {
      if (!this.pokemonRegister[pokemonId]) {
        this.pokemonRegister = {
          ...this.pokemonRegister,
          [pokemonId]: { owned: false }
        };
      }
    },
    markPokemonAsCaught() {
      if (this.currentWildPokemonId) {
        const updatedPokemon = { ...this.pokemonRegister[this.currentWildPokemonId], owned: true };
        this.pokemonRegister = {
          ...this.pokemonRegister,
          [this.currentWildPokemonId]: updatedPokemon
        };
        this.wildEncounterState = 'CAUGHT';
      }
    },
    capturePokemon() {
      fetch(`${API_URL}/capture`)
        .then(response => {
          if (response.status === 200) {
            this.markPokemonAsCaught();
          } else {
            console.error('Error capturing pokemon:', response.status);
            this.wildEncounterState = 'MAIN';
          }
        })
        .catch(error => {
          console.error('Error capturing pokemon:', error);
          this.wildEncounterState = 'MAIN';
        });
    },
    saveGame() {
      this.isSaving = true;
      const saveData = {
        x: this.playerX,
        y: this.playerY,
        direction: this.facingDirection,
        pokedex: this.pokemonRegister
      };

      fetch(`${API_URL}/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(saveData)
      })
        .then(response => {
          if (response.status === 200) {
            this.menuState = 'SAVED';
          }
          this.isSaving = false;
        })
        .catch(error => {
          console.error('Error saving game:', error);
          this.isSaving = false;
        });
    },
    handleSelectMenuOption(selectorPos) {
      switch (selectorPos) {
        case 0:
          this.togglePokedex();
          this.toggleMenu();
          break;
        case 1:
          this.saveGame();
          break;
        case 2:
          this.toggleMenu();
          break;
        default:
          break;
      }
    },
    changeSelectorPos(offset) {
      const menuOptions = 3; // Número de opciones en el menú
      this.selectorPos = (this.selectorPos + offset + menuOptions) % menuOptions;
    },
    changeWildEncounterSelector(direction) {
      if (direction === 'up' || direction === 'down') {
        this.changeSelectorPos(direction === 'up' ? -1 : 1);
      }
    },
    isFacingSign() {
      let signX = this.playerX;
      let signY = this.playerY;
      switch (this.facingDirection) {
        case 'north':
          signY--;
          break;
        case 'south':
          signY++;
          break;
        case 'west':
          signX--;
          break;
        case 'east':
          signX++;
          break;
      }
      return blocks[signY][signX] === 10;
    },
    handleUnknownStatus() {
      fetch(`${API_URL}/my_status_code_is_unknown`)
        .then(response => {
          if (response.status === 201) {
            this.isInWildEncounter = true;
            this.currentWildPokemonId = 201;
            this.wildEncounterState = 'START';
            this.updatePokemonRegister(this.currentWildPokemonId);
          }
        })
        .catch(error => console.error('Error fetching unknown status:', error));
    }
  },
  mounted() {
    // Si el backend no está disponible, el mock en src/mock.js responderá.
    fetch(`${API_URL}/initial_info`)
      .then(response => response.json())
      .then(data => {
        this.playerX = data.x;
        this.playerY = data.y;
        this.facingDirection = data.direction;
        this.pokemonRegister = data.pokedex || {};
      })
      .catch(error => console.error('Error loading initial info:', error));
  }
};
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}
#gameContainer {
  position: relative;
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}
</style>
