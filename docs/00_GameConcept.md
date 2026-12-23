# High-level concept
We are making a single-player, turn-based, text-based, one hero RPG called "Death Is Subjective"

# Player Fantasy
Player explores the world, fights monsters, does quests and grows in power by the means of gaining levels, improving attributes and acquiring better equipment.

# Player Characteristics
Player has 7 stats: Strength, Toughness, Dexterity, Perception, Intelligence, Devotion and Charisma. This attributes affect combat and quests.

Player has current and maximum health, player has current and maximum mana.

PLayer had Defense and Protection, derived from player's equipment.

Player has Magic Resistance, derived from player's equipment. 

Player has gold.

Player has experience.

Player has level.

# Mob Characteristics
Mobs have level.

Mobs have 1-4 attacks.

Each attack has a type (magical or physical), ChanceToHit and damage.

Mobs have current and maximum health.

# Equipment and inventory
Player can equip armor, the slots are head, chest and feet.
Player can equip a weapon and a shield, or a two handed weapon.
Player can equip jewelry, the slots are ring 1, ring 2 and necklace.
Player can equip usable items, there are 4 slots.
Players can equip 3 spells.

As the player explores and quests, they collect loot, some of which is equippable, some can only be sold. Player can also buy equipment in shops.

# Interface
Left-hand column shows player's level and experience, stats, health and mana, gold.
Below there is a menu: equipment, inventory, spells.

Central section of the screen is an interface of for the player's current activity: an exploration interface showing a location, shop interface, guild interface, or a combat interface.

# Combat
Combat is turn-based and is detailed in 01_Combat.md


# Coding agents
The development is done by coding agents (Codex, Claude Code). Human operator provides input, but does not edit or read the code.

# Tech
The game is browser-based client-side game.
Main tech is HTML, Typescript, Vite.

# Development
Data, model and interface should be separate.
The game should be easy to expand.