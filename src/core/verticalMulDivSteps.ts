export interface VerticalMulPartial {
  value: number;
  shift: number;
}

export interface VerticalMulSteps {
  singleDigitCarries: string[];
  partials: VerticalMulPartial[];
  hasMultiplePartials: boolean;
}

export interface LongDivisionStep {
  endCol: number;
  workingValue: number;
  subtractValue: number;
  remainderAfter: number;
  showWorkingRow: boolean;
}

export interface LongDivisionSteps {
  dividendDigits: string[];
  quotientCols: string[];
  steps: LongDivisionStep[];
  finalRemainder: number;
}

function computeSingleDigitCarries(a: number, singleDigitB: number, totalCols: number): string[] {
  const carries = Array<string>(totalCols).fill('');
  const aDigits = String(a).split('').reverse();
  let carry = 0;

  for (let i = 0; i < aDigits.length; i += 1) {
    const prod = Number(aDigits[i]) * singleDigitB + carry;
    carry = Math.floor(prod / 10);
    const targetCol = totalCols - 2 - i;
    if (carry > 0 && targetCol >= 0) {
      carries[targetCol] = String(carry);
    }
  }
  return carries;
}

export function computeVerticalMulSteps(
  a: number,
  b: number,
  totalCols: number,
): VerticalMulSteps {
  const bDigitsRev = String(b).split('').reverse();
  const hasMultiplePartials = bDigitsRev.length > 1;
  const singleDigitCarries = hasMultiplePartials
    ? Array<string>(totalCols).fill('')
    : computeSingleDigitCarries(a, b, totalCols);

  const partials: VerticalMulPartial[] = bDigitsRev.map((ch, shift) => ({
    value: a * Number(ch),
    shift,
  }));

  return { singleDigitCarries, partials, hasMultiplePartials };
}

export function computeLongDivisionSteps(dividend: number, divisor: number): LongDivisionSteps {
  const dividendDigits = String(dividend).split('');
  const quotientCols = Array<string>(dividendDigits.length).fill('');
  const steps: LongDivisionStep[] = [];
  let current = 0;
  let started = false;

  for (let i = 0; i < dividendDigits.length; i += 1) {
    current = current * 10 + Number(dividendDigits[i]);
    const qDigit = Math.floor(current / divisor);
    if (!started && qDigit === 0 && i < dividendDigits.length - 1) {
      continue;
    }
    const isFirstStep = !started;
    started = true;
    quotientCols[i] = String(qDigit);
    const subtractValue = qDigit * divisor;
    const remainderAfter = current - subtractValue;
    steps.push({
      endCol: i,
      workingValue: current,
      subtractValue,
      remainderAfter,
      showWorkingRow: !isFirstStep,
    });
    current = remainderAfter;
  }

  return {
    dividendDigits,
    quotientCols,
    steps,
    finalRemainder: current,
  };
}
