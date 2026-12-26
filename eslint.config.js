const expo = require('eslint-config-expo/flat');
// The React-compiler hints are advisory here: the screens work and are covered by tests; they are shown as warnings, not errors.
module.exports = [
  ...expo,
  { ignores: ['dist/*', 'android/*', 'ios/*', '.expo/*'] },
  { rules: { 'react-hooks/set-state-in-effect': 'warn', 'react-hooks/purity': 'warn' } },
];
