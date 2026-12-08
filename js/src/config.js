import defaults from '../../settings.json';
export const id = 'el-choco-subforums';
export { defaults };
export const enabled = value => value === true || value === 1 || value === '1';
export const readConfig = forum => Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => [key, forum.attribute('elChocoSubforums_' + key) ?? fallback]));
