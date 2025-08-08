function generatePlateNumbers(n) {
  n = BigInt(n);

  const pow = (base, exp) => base ** exp;
  const TEN = 10n,
    TWENTY_SIX = 26n;

  const groupSizes = [
    pow(TEN, 6n),
    pow(TEN, 5n) * TWENTY_SIX,
    pow(TEN, 4n) * pow(TWENTY_SIX, 2n),
    pow(TEN, 3n) * pow(TWENTY_SIX, 3n),
    pow(TEN, 2n) * pow(TWENTY_SIX, 4n),
    TEN * pow(TWENTY_SIX, 5n),
    pow(TWENTY_SIX, 6n),
  ];

  let groupIndex = 0;
  let remaining = n;
  while (remaining >= groupSizes[groupIndex]) {
    remaining -= groupSizes[groupIndex];
    groupIndex++;
    if (groupIndex >= groupSizes.length) throw new RangeError("n too large");
  }

  const numDigits = 6 - groupIndex;
  const numLetters = groupIndex;

  const lettersBase = pow(TWENTY_SIX, BigInt(numLetters));
  const numPart = lettersBase === 0n ? remaining : remaining / lettersBase;
  let lettersVal = lettersBase === 0n ? 0n : remaining % lettersBase;

  const numStr = numPart.toString().padStart(numDigits, "0");

  let letters = "";
  for (let i = 0; i < numLetters; i++) {
    const ch = Number(lettersVal % TWENTY_SIX);
    letters = String.fromCharCode("A".charCodeAt(0) + ch) + letters;
    lettersVal = lettersVal / TWENTY_SIX;
  }

  return numStr + letters;
}

/*
console.log(generatePlateNumbers(0)); // 000000
console.log(generatePlateNumbers(1)); // 000001
console.log(generatePlateNumbers(999_999)); // 999999
console.log(generatePlateNumbers(1_000_000)); // 00000A
console.log(generatePlateNumbers(1_000_001)); // 00001A
console.log(generatePlateNumbers(1_000_000 + 2_599_999)); // 99999Z
console.log(generatePlateNumbers(1_000_000 + 2_600_000)); // 0000AA
*/
