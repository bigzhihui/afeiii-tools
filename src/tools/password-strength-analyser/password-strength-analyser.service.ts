import _ from 'lodash';

export { getPasswordCrackTimeEstimation, getCharsetLength };

function prettifyExponentialNotation(exponentialNotation: number) {
  const [base, exponent] = exponentialNotation.toString().split('e');
  const baseAsNumber = Number.parseFloat(base);
  const prettyBase = baseAsNumber % 1 === 0 ? baseAsNumber.toLocaleString() : baseAsNumber.toFixed(2);
  return exponent ? `${prettyBase}e${exponent}` : prettyBase;
}

function getHumanFriendlyDuration({ seconds, chinese }: { seconds: number; chinese: boolean }) {
  if (!Number.isFinite(seconds)) {
    return chinese ? '超出估算范围' : 'Outside the estimate range';
  }
  if (seconds <= 0.001) {
    return chinese ? '不足 1 毫秒' : 'Less than a millisecond';
  }

  if (seconds < 1) {
    return chinese ? '不足 1 秒' : 'Less than a second';
  }

  const timeUnits = [
    { unit: 'millennium', secondsInUnit: 31536000000, format: prettifyExponentialNotation, plural: 'millennia' },
    { unit: 'century', secondsInUnit: 3153600000, plural: 'centuries' },
    { unit: 'decade', secondsInUnit: 315360000, plural: 'decades' },
    { unit: 'year', secondsInUnit: 31536000, plural: 'years' },
    { unit: 'month', secondsInUnit: 2592000, plural: 'months' },
    { unit: 'week', secondsInUnit: 604800, plural: 'weeks' },
    { unit: 'day', secondsInUnit: 86400, plural: 'days' },
    { unit: 'hour', secondsInUnit: 3600, plural: 'hours' },
    { unit: 'minute', secondsInUnit: 60, plural: 'minutes' },
    { unit: 'second', secondsInUnit: 1, plural: 'seconds' },
  ];

  const units = ['千年', '世纪', '个十年', '年', '个月', '周', '天', '小时', '分钟', '秒'];
  return _.chain(timeUnits)
    .map(({ unit, secondsInUnit, plural, format = _.identity }, index) => {
      const quantity = Math.floor(seconds / secondsInUnit);
      seconds %= secondsInUnit;

      if (quantity <= 0) {
        return undefined;
      }

      const formattedQuantity = format(quantity);
      return chinese ? `${formattedQuantity} ${units[index]}` : `${formattedQuantity} ${quantity > 1 ? plural : unit}`;
    })
    .compact()
    .take(2)
    .join(chinese ? '，' : ', ')
    .value();
}

function getPasswordCrackTimeEstimation({ password, guessesPerSecond = 1e9, chinese = false }: { password: string; guessesPerSecond?: number; chinese?: boolean }) {
  const charsetLength = getCharsetLength({ password });
  const passwordLength = Array.from(password).length;
  const supported = passwordLength > 0 && /^[ -~]+$/.test(password);

  const entropy = password === '' ? 0 : Math.log2(charsetLength) * passwordLength;

  const secondsToCrack = 2 ** entropy / guessesPerSecond;

  const crackDurationFormatted = getHumanFriendlyDuration({ seconds: secondsToCrack, chinese });

  const score = Math.min(entropy / 128, 1);

  return {
    supported,
    entropy,
    charsetLength,
    passwordLength,
    crackDurationFormatted,
    secondsToCrack,
    score,
  };
}

function getCharsetLength({ password }: { password: string }) {
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasDigits = /\d/.test(password);
  const hasSpecialChars = /[!-/:-@[-`{-~]/.test(password);

  let charsetLength = 0;

  if (hasLowercase) {
    charsetLength += 26;
  }
  if (hasUppercase) {
    charsetLength += 26;
  }
  if (hasDigits) {
    charsetLength += 10;
  }
  if (hasSpecialChars) {
    charsetLength += 32;
  }

  return charsetLength + (password.includes(' ') ? 1 : 0);
}
