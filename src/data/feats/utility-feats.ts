export const utilityFeats = [

{
    id: "armor-proficiency-light",
    name: "Armor Proficiency, Light",
    categories: ["Utility Feats"],
    markdownContent: `# Armor Proficiency, Light
*You are skilled at wearing light armors.*

**Benefit:** When you wear light armor, the armor check penalty for that armor applies only to Dexterity- and Strength-based skill checks.

**Normal:** A character who is wearing armor with which he is not proficient applies its armor check penalty to attack rolls and to all skill checks that involve moving.`
},
{
    id: "armor-proficiency-medium",
    name: "Armor Proficiency, Medium",
    categories: ["Utility Feats"],
    prerequisites: "Light Armor Proficiency",
    markdownContent: `# Armor Proficiency, Medium
*You are skilled at wearing medium armor.*

**Prerequisite:** Light Armor Proficiency.

**Benefit:** When you wear medium armor, the armor check penalty for that armor applies only to Dexterity- and Strength-based skill checks.

**Normal:** A character who is wearing armor with which he is not proficient applies its armor check penalty to attack rolls and to all skill checks that involve moving.`
},
{
    id: "armor-proficiency-heavy",
    name: "Armor Proficiency, heavy",
    categories: ["Utility Feats"],
    prerequisites: "Medium Armor Proficiency",
    markdownContent: `# Armor Proficiency, Heavy
*You are skilled at wearing medium armor.*

**Prerequisite:** Medium Armor Proficiency.

**Benefit:** When you wear heavy armor, the armor check penalty for that armor applies only to Dexterity- and Strength-based skill checks.

**Normal:** A character who is wearing armor with which he is not proficient applies its armor check penalty to attack rolls and to all skill checks that involve moving.`
},
{
    id: "armored-athlete",
    name: "Armored Athlete",
    categories: ["Utility Feats"],
    prerequisites: "Medium Armor Proficiency",
    changes: "Now affects all Strength-based and Dexterity-based skills. No longer requires rank investment to scale. ACP Reduction decreased from 3/6 to 2/4.",
    markdownContent: `# Armored Athlete
*You have trained to perform athletic maneuvers while wearing armor.*

**Prerequisites:** Medium Armor Proficiency.

**Benefit:** While wearing armor with which you are proficient, reduce the armor check penalty applied to all Strength- and Dexterity-based skill checks by 2. This reduction increases to 4 at 10th level. This bonus cannot reduce an armor check penalty below 0.

You may attempt Strength- and Dexterity-based skill checks while wearing armor without increasing the DC due to the armor’s penalties.

**Normal:** Without this feat, armor imposes its full armor check penalty on Strength- and Dexterity-based skill checks.

## Combat Trick
You can spend 3 stamina points to take 10 on a Strength- or Dexterity-based skill even when doing so would not normally be allowed because of strenuous circumstances.`
},
{
id: "endurance",
name: "Endurance",
categories: ["Utility Feats"],
changes: "Changed to a Utility Feat.",
markdownContent: `# Endurance
*Harsh conditions or long exertions do not easily tire you.*

**Benefit:** You gain a +4 bonus on the following checks and saves: Swim checks made to resist nonlethal damage from exhaustion; Constitution checks made to continue running; Constitution checks made to avoid nonlethal damage from a forced march; Constitution checks made to hold your breath; Constitution checks made to avoid nonlethal damage from starvation or thirst; Fortitude saves made to avoid nonlethal damage from hot or cold environments; and Fortitude saves made to resist damage from suffocation.

You may sleep in light or medium armor without becoming fatigued.

**Normal:** A character without this feat who sleeps in medium or heavier armor becomes fatigued the next day.`
},
{
id: "martial-weapon-proficiency",
name: "Martial Weapon Proficiency",
categories: ["Utility Feats"],
changes: "Now grants proficiency with all martial weapons, not just a single weapon.",
markdownContent: `# Martial Weapon Proficiency
*You are trained in the use of martial weapons.*

**Benefit:** You make attack rolls with all martial weapons without the non-proficient penalty.

**Normal:** When using a weapon with which you are not proficient, you take a –4 penalty on attack rolls.`,
},
{
id: "run",
name: "Run",
categories: ["Utility Feats"],
changes: "Changed to a Utility Feat.",
markdownContent: `# Run
*You are swift of foot.*

**Benefit:** When running, you move five times your normal speed (if wearing medium, light, or no armor and carrying no more than a medium load) or four times your speed (if wearing heavy armor or carrying a heavy load). If you make a jump after a running start (see Acrobatics), you gain a +4 bonus on your Acrobatics check. While running, you retain your Dexterity bonus to your Armor Class.

**Normal:** You move four times your speed while running (if wearing medium, light, or no armor and carrying no more than a medium load) or three times your speed (if wearing heavy armor or carrying a heavy load), and you lose your Dexterity bonus to AC.`
},
{
id: "quick-draw",
name: "Quick Draw",
categories: ["Utility Feats"],
changes: "Merged Quick Draw and Quick Stow into a single feat. Removed BAB prerequisite. Allows drawing a weapon as part of any attack action, as an immediate action to establish a threatened area for attacks of opportunity, and sheathing as a free action. Clarifies weapon swaps during full attacks and handling of hidden or thrown weapons.",
markdownContent: `# Quick Draw
*You can transition between weapons with speed and precision, never leaving yourself unarmed.*

**Benefit:** You may draw a weapon as part of any attack action you make with it. In addition, you may draw a weapon as an immediate action to establish a threatened area, allowing you to make an attack of opportunity against a creature that provokes, provided you are not flat-footed or have the ability to make attacks of opportunity while flat-footed (such as Combat Reflexes).

During a full-attack action, you may draw a different weapon between attacks. Each weapon drawn must be used for an attack. Changing weapons does not alter declared attack modifiers, nor does it retroactively grant additional attacks from feats or abilities that apply only to specific weapon types, such as Rapid Shot.

You may sheathe a weapon as a free action on your turn. Hidden weapons may be drawn as a move action, using the Sleight of Hand skill to determine whether the weapon is successfully retrieved. Thrown weapons may be drawn at the full rate of attacks allowed by a full-attack action. When you pick up or successfully steal an item, you may stow it as part of the same action used to acquire it.

**Normal:** Without this feat, drawing a weapon is a move action. A character with a base attack bonus of +1 or higher may draw a weapon as a free action as part of a move action or as part of a charge. Sheathing a weapon is a move action and provokes attacks of opportunity.`
},
{
id: "shield-brace",
name: "Shield Brace",
categories: ["Utility Feats"],
changes: "Changed to a Utility Feat. Removed BAB prerequisite. Removed Shield's ACP penalty to attack rolls.",
markdownContent: `# Shield Brace
*You’ve mastered the art of balancing a polearm’s weight against a shield’s stability.*

**Prerequisites:** Shield Proficiency.

**Benefit:** While wielding a light, heavy, or tower shield with which you are proficient, you may wield a weapon from the polearm or spears weapon group as though it were a one-handed weapon.

When used this way, the weapon is treated as one-handed for the purpose of calculating damage and for any combat options, such as *Risky Strike*.

**Normal:** Weapons in the polearms and spears weapon groups that require two hands cannot normally be used while wielding a shield.`
},
{
id: "shield-proficiency",
name: "Shield Proficiency",
categories: ["Utility Feats"],
changes: "Merged with Tower Shield Proficiency.",
markdownContent: `# Shield Proficiency
*You are trained in how to properly use a shield.*

**Benefit:** When you use a shield, including tower shields, the shield’s armor check penalty only applies to Strength- and Dexterity-based skills.

**Normal:** When you are using a shield with which you are not proficient, you take the shield’s armor check penalty on attack rolls and on all skill checks that involve moving.`
},
{
id: "tower-shield-specialist",
name: "Tower Shield Specialist",
categories: ["Utility Feats"],
changes: "Replaced prerequisites. Now Removes the attack penalty and allowed tower shield bashing. Decreased Armor Check penalty reduction. Removed Armor Training class feature scaling.",
markdownContent: `# Tower Shield Specialist
*You have trained to wield the cumbersome tower shield with practiced efficiency.*

**Prerequisites:** Tower Shield Proficiency.

**Benefit:** While wielding a tower shield, you no longer take the –2 penalty on attack rolls normally imposed by the shield’s encumbrance.

You may bash with a tower shield, treating it as a martial melee weapon that deals 1d8 bludgeoning damage (1d6 if Small). A tower shield used in this way counts as a heavy shield for the purpose of shield bashes, shield spikes, and magical shield special abilities such as the *bashing* property.

In addition, while wielding a tower shield, you reduce its armor check penalty by 2.

**Normal:** A tower shield imposes a –2 penalty on attack rolls when used in combat, and cannot be used to bash.`
}
];
