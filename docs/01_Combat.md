# Combat details
Player can fight up to 3 opponents at a time.

Each turn, player chooses what to do: attack with a weapon, cast a spell, use an item, defend or try to escape.

Each turn, opponents can attack, cast a spell or defend. They do not use items and do not escape.

Opponents have fewer stats than player, their stats are Physical Attack, Magical Attack and Defense. They also have level, current health, max health.

# Chance to hit

## Physical attack by player

### Concept
1. guaranteed 25% hit chance regardless of stats
2. 100% hit if the player's level significantly above the opponents, let's say double the opponent's.
3. Dexterity improves hit chance with diminishing returns, and the returns start to diminish as dexterity value approaches player's level.
4. Item's +N to hit adds N/10, up to 0.9 hit chance. If the hit chance is above 0.9, it adds nothing.

### Formula
R = PlayerLevel/OpponentLevel
E = PlayerDexterity/(PlayerDexterity + PlayerLevel)
B = 0.5 + 0.5*E

If R<1 then HitChance = 0.25+(B-0.25)*R
If R>=1 and R<2 then HitChance =  B+(1-B)(R-1)
If R>=2 then HitChance=1

If HitChance<0.9 then HitChance = Min(0.9, HitChance+N/10)

## Magical attack by player
Magical attack's chance to hit is similar to that of Physical attack, only Perception is used in place of Dexterity

## Physical attack by mob
If PlayerDexterity < 200 then T = PlayerDexterity / 200
If PlayerDexterity >= 200 then T = ( 200 + sqrt(PlayerDexterity-200) ) / 200
HitChance=Min(0.9, OpponentLevel/PlayerLevel) / T

# Damage

## Physical attack by player

### Concept
1. damage scales with player's level as compared to opponent's level, but not in a way that makes weapon's base damage meaningless and only level difference is important
2. damage scales with player's strength in a way that keeps having a better weapon meaningful, and the scaling diminishes if strength is higher than the level

### Formula
k=0.75
A = 1 + k * (PlayerLevel-OpponentLevel) / (PlayerLevel+OpponentLevel)

If PlayerStrength<=PlayerLevel then S = PlayerStrength
If PlayerStrength>PlayerLevel then S = PlayerLevel + PlayerLevel * ln(PlayerStrength/PlayerLevel)

B = 1 + 0.05*S

Damage = WeaponDamage*A*B

## Magical attack by player
Similar to Physical attack, but based on Intelligence instead of Strength and Spell damage instead of WeaponDamage