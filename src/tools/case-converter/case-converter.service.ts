import {
  camelCase,
  capitalCase,
  constantCase,
  dotCase,
  headerCase,
  noCase,
  paramCase,
  pascalCase,
  pathCase,
  sentenceCase,
  snakeCase,
} from 'change-case';

const options = { stripRegexp: /[^\p{L}\p{M}\p{N}]+/gu };

export function convertCase(input: string) {
  return {
    lowercase: input.toLowerCase(),
    uppercase: input.toUpperCase(),
    camelcase: camelCase(input, options),
    capitalcase: capitalCase(input, options),
    constantcase: constantCase(input, options),
    dotcase: dotCase(input, options),
    headercase: headerCase(input, options),
    nocase: noCase(input, options),
    paramcase: paramCase(input, options),
    pascalcase: pascalCase(input, options),
    pathcase: pathCase(input, options),
    sentencecase: sentenceCase(input, options),
    snakecase: snakeCase(input, options),
    mockingcase: Array.from(input, (char, index) => index % 2 === 0 ? char.toUpperCase() : char.toLowerCase()).join(''),
  };
}
