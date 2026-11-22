// Catches undefined variables, unused code and similar mistakes. No style rules: the project has no formatter.
const names = (list) => Object.fromEntries(list.map((n) => [n, 'readonly']));

const shared = [
  'console', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'URL', 'URLSearchParams', 'Intl', 'JSON', 'Math',
  'Date', 'Number', 'String', 'Array', 'Object', 'Promise', 'Set', 'Map', 'Error', 'Boolean', 'RegExp', 'Symbol', 'Proxy',
  'parseInt', 'parseFloat', 'isNaN', 'encodeURIComponent', 'decodeURIComponent', 'fetch', 'crypto'
];
const node = [...shared, 'process', 'Buffer', '__dirname', 'require', 'module'];
const browser = [
  ...shared, 'window', 'document', 'localStorage', 'sessionStorage', 'navigator', 'location', 'history', 'requestAnimationFrame',
  'CustomEvent', 'Event', 'alert', 'confirm', 'prompt', 'Blob', 'FormData', 'HTMLElement', 'IntersectionObserver'
];

const rules = {
  'no-undef': 'error',
  'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }],
  'no-redeclare': 'error',
  'no-dupe-keys': 'error',
  'no-unreachable': 'error'
};

export default [
  { ignores: ['node_modules/**', 'css/**', 'assets/**'] },
  { files: ['api/**/*.js', 'tests/**/*.js', 'eslint.config.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: names(node) }, rules },
  { files: ['scripts/**/*.cjs', 'tests/**/*.cjs'], languageOptions: { ecmaVersion: 2023, sourceType: 'commonjs', globals: names(node) }, rules },
  { files: ['js/**/*.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: names(browser) }, rules }
];
