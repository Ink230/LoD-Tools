import { IrongoonCategories, IrongoonInputs, IrongoonOption } from '../models/irongoon.model';

const stock = 'STOCK';
const campaign = 'RANDOM_CAMPAIGN';
const battle = 'RANDOM_BATTLE';
const counterColours = [stock, campaign, 'RANDOM_CHARACTER', 'CONTRASTING', 'OPPOSING_ELEMENT'];

function choice(descriptor: string, name: string, values: string[], tooltip: string): IrongoonOption {
  const dataList = values.map(value => ({
    value,
    name: value.toLowerCase().split('_').map(word => word[0].toUpperCase() + word.slice(1)).join(' '),
  }));
  return { id: 0, descriptor, name, inputType: IrongoonInputs.Dropdown, value: 1, data: dataList[0], dataList, tooltip };
}

function toggle(descriptor: string, name: string, tooltip: string): IrongoonOption {
  return { id: 0, descriptor, name, inputType: IrongoonInputs.Slider, value: 1, tooltip };
}

function count(descriptor: string, name: string, tooltip: string): IrongoonOption {
  return { id: 0, descriptor, name, inputType: IrongoonInputs.Number, value: 0, maximum: 2147483646, tooltip };
}

const commands = [
  ['Attack', 0], ['Guard', 20], ['Items', 25], ['Additions', 15], ['Transform', 10],
  ['Special', 20], ['Dragoon Attack', 0], ['Spells', 15], ['Escape', 30], ['Change Character', 10],
] as const;

export function battleCategory(): IrongoonCategories {
  const colours = [
    choice('additionGuideColour', 'Addition Guide Colour', [stock, campaign, 'RANDOM_CHARACTER', 'CHARACTER_ELEMENT', 'DRAGOON_ELEMENT'],
      'Keep your original colours, roll one colour per campaign or character, or follow the active character or Dragoon element.'),
    choice('additionCounterColour', 'Counter Guide Colour', counterColours,
      'Use a seeded colour, contrast with the guide or use the opposing element. Contrast is the fallback when no suitable opposite exists.'),
    choice('additionCounterShieldColour', 'Counter Shield Colour', counterColours,
      'Choose the counter shield colour separately from the counter guide.'),
  ];
  const recruitment = [
    choice('partyRecruitment', 'Story Recruitment', [stock, campaign],
      'Shuffle story positions once for a new campaign. Set Enable All Characters to Stock under Gameplay to follow the shuffled joins.'),
    choice('partyRecruitmentReplacements', 'Successors', ['REPLACE', 'RETAIN_AND_ADD'],
      'When the story replaces a recruit, remove the outgoing character or keep both. Unlocking everyone overrides removals.'),
    choice('partyRecruitmentTemporaryRemovals', 'Temporary Removals', ['STORY_CONTROLLED', 'IGNORED'],
      'Follow temporary story absences for the assigned character or ignore those absences. New campaigns only.'),
  ];
  const restrictions: IrongoonOption[] = [
    choice('battleCommands', 'Battle Commands', [stock, campaign, battle],
      'Stock ignores the percentages below. Random Campaign repeats the roll for each encounter ID. Random Battle rerolls each fight. Forced actions and protected encounters take priority.'),
    ...commands.map(([name, value]) => ({
      ...count('battleCommand' + name.replaceAll(' ', ''), name,
        'Independent chance to disable ' + name + '. Zero excludes it. Basic attacks remain available when no offensive alternative is usable.'),
      value, percentage: true, maximum: 100,
    })),
  ];
  const swaps = [
    choice('battleCharacterSwapping', 'Voluntary Swaps', [stock, 'DISABLED', battle, 'RANDOM_CHARACTER', 'RANDOM_TURN'],
      'Keep normal availability, disable voluntary swaps, or allow them with a 50% chance per battle, campaign character or player turn. Automatic replacements work independently.'),
    toggle('battleCharacterSwapRandomReplacement', 'Random Living Reserve', 'Choose a random eligible living reserve for all swaps. Otherwise choose manually, with automatic replacements taking the first eligible reserve.'),
    count('battleCharacterSwapLimit', 'Voluntary Swap Limit', 'Successful voluntary swaps per battle. Zero is unlimited. Automatic replacements are free.'),
    count('battleCharacterSwapForcedRotation', 'Rotation Interval', 'Rotate after this many normal player turns. Zero turns rotation off. Death replacement takes priority.'),
    toggle('battleCharacterSwapDeathReplacement', 'Replace Fallen Allies', 'Replace a fallen ally with a living reserve when possible, even if voluntary swaps are disabled.'),
    toggle('battleCharacterSwapLockRandomizedParty', 'Lock Randomized Party', 'Block voluntary changes when Battle Party is randomized. Automatic replacements still apply.'),
    toggle('battleCharacterSwapBossOnly', 'Boss Swaps Only', 'Restrict voluntary and automatic changes to recognized boss encounters. Protected battles retain their original rules.'),
  ];
  const encounters = [
    choice('enemyFormation', 'Enemy Formation', [stock, campaign, battle], 'Replace ordinary random encounters, including rare enemies. Campaign rolls per area and original formation. Battle rerolls every fight.'),
    choice('enemyFormationPool', 'Formation Pool', ['SAME_AREA', 'GLOBAL'], 'Draw from this area or all areas. Keep the original formation if there is no compatible replacement.'),
    choice('monsterBehaviour', 'Enemy Behaviour', ['MAINTAIN_STOCK', 'SEEDED_FORMATION', 'PASSIVE'], 'Favor existing attacks by seed and formation, or skip normal actions for non-rare enemies. Unsupported scripts keep their original behaviour.'),
    toggle('battleDisableTurnRegen', 'Disable Turn Recovery', 'Stop positive HP, MP and SP recovery per turn in ordinary encounters. Drains still apply.'),
    toggle('battleDisableHitRegen', 'Disable Hit Recovery', 'Stop party MP and SP recovery from taking physical or magical hits in ordinary encounters.'),
    toggle('battleDisableGuardHealing', 'Disable Guard Healing', 'Guard still reduces damage but no longer restores HP in ordinary encounters.'),
  ];
  const group = (id: number, name: string, options: IrongoonOption[]) => ({
    id, name, options: options.map((option, index) => ({ ...option, id: index })),
  });
  return {
    id: 5, name: 'Battle',
    columns: [
      { id: 0, name: 'Party', settings: [group(0, 'Addition Colours', colours), group(1, 'Story Recruitment', recruitment)] },
      { id: 1, name: 'Commands', settings: [group(0, 'Command Restrictions', restrictions)] },
      { id: 2, name: 'Battle Rules', settings: [group(0, 'Character Swapping', swaps), group(1, 'Random Encounters', encounters)] },
    ],
  };
}

export type BuildTarget = 'future' | 'latest' | 'rb3';

export function supportsSetting(target: BuildTarget, key: string): boolean {
  if (target === 'future') return true;
  if (key.startsWith('battleCharacterSwap') || key.startsWith('dragoonSpell')) return false;
  if (key.startsWith('addition') && !['additionGuideColour', 'additionCounterColour', 'additionCounterShieldColour'].includes(key)) return false;
  return target === 'latest' || !(key.startsWith('battleDisable') || key.startsWith('enemyFormation')
    || ['monsterBehaviour', 'battleCommandChangeCharacter', 'additionCounterShieldColour'].includes(key));
}
