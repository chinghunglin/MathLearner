export type GenericToolCode =
  | 'VM'
  | 'MM'
  | 'FO'
  | 'FD'
  | 'FM'
  | 'CT'
  | 'UC'
  | 'GC'
  | 'HG'
  | 'CD'
  | 'NB'
  | 'BM'
  | 'AM'
  | 'NL'
  | 'KK'
  | 'NP'
  | 'AB'
  | 'MA'
  | 'TF'
  | 'RD'
  | 'LM'
  | 'BS'
  | 'FW'
  | 'MS'
  | 'BB'
  | 'VD';

export interface KenKenCage {
  cells: [number, number][];
  target: number;
  operator: '+' | '-' | '×' | '';
}

export type ProblemVisual =
  | { kind: 'text' }
  | { kind: 'vertical-mul'; a: number; b: number; answer: number }
  | { kind: 'vertical-div'; dividend: number; divisor: number; quotient: number; remainder: number }
  | {
      kind: 'fraction';
      numA: number;
      denA: number;
      numB: number;
      denB: number;
      operator: '+' | '-';
      ansNum: number;
      ansDen: number;
    }
  | { kind: 'clock'; hours: number; minutes: number }
  | {
      kind: 'geometry';
      shape: 'rect' | 'square' | 'triangle' | 'parallelogram';
      width: number;
      height: number;
      ask: 'area' | 'perimeter';
      unit: string;
    }
  | {
      kind: 'bar-chart';
      title: string;
      labels: string[];
      values: number[];
      question: string;
    }
  | {
      kind: 'hundred-grid';
      operator: '+' | '-' | '×';
      colHeaders: number[];
      rowHeaders: number[];
      grid: number[][];
    }
  | {
      kind: 'cherry-decomp';
      operator: '+' | '-';
      a: number;
      b: number;
      splitTarget: 'a' | 'b';
      part1: number;
      part2: number;
      answer: number;
    }
  | {
      kind: 'number-bonds';
      whole: number;
      left: number;
      right: number;
      missing: 'whole' | 'left' | 'right';
    }
  | {
      kind: 'bar-model';
      partALabel: string;
      partBLabel: string;
      partAVal: number;
      partBVal: number;
      totalVal: number;
      ask: 'total' | 'partB' | 'diff';
    }
  | {
      kind: 'area-model';
      a: number;
      b: number;
      aParts: number[];
      bParts: number[];
      cells: number[][];
      answer: number;
    }
  | {
      kind: 'number-line';
      start: number;
      hops: number[];
      end: number;
      operator: '+' | '-';
    }
  | {
      kind: 'kenken';
      size: number;
      cages: KenKenCage[];
      solution: number[][];
    }
  | {
      kind: 'number-pyramid';
      rows: number[][];
      masked: boolean[][];
    }
  | {
      kind: 'abacus-column';
      numbers: number[];
      answer: number;
    }
  | {
      kind: 'ten-frames';
      a: number;
      b: number;
      mode: 'count' | 'add' | 'sub';
      answer: number;
    }
  | {
      kind: 'rechendreieck';
      inner: [number, number, number];
      edges: [number, number, number];
      hideInner: [boolean, boolean, boolean];
      hideEdges: [boolean, boolean, boolean];
    }
  | {
      kind: 'lattice-mul';
      a: number;
      b: number;
      answer: number;
    }
  | {
      kind: 'balance-scale';
      boxCount: number;
      leftExtra: number;
      rightTotal: number;
      boxValue: number;
    }
  | {
      kind: 'fraction-wall';
      numA: number;
      denA: number;
      numB: number;
      denB: number;
      ask: 'equiv' | 'compare' | 'add';
      answerText: string;
    }
  | {
      kind: 'magic-square';
      grid: number[][];
      masked: boolean[][];
      magicSum: number;
    }
  | {
      kind: 'base10-blocks';
      hundreds: number;
      tens: number;
      ones: number;
      subtractOnes?: number;
      answer: number;
    }
  | {
      kind: 'vedic-math';
      a: number;
      b: number;
      strategy: 'same-head' | 'near-100' | 'mul-11';
      hintLeft: string;
      hintRight: string;
      answer: number;
    };

export interface GenericMathProblem {
  index: number;
  prompt: string;
  answerText: string;
  detailText?: string;
  visual: ProblemVisual;
}

export interface ToolOptionDef {
  value: string;
  label: string;
}

export interface ToolSpec {
  code: GenericToolCode;
  id: string;
  title: string;
  defaultSheetTitle: string;
  modes: ToolOptionDef[];
  levels: ToolOptionDef[];
  defaultMode: string;
  defaultLevel: string;
  defaultCount: number;
  preferredCols: number;
  generate: (mode: string, level: string, count: number, seed: number) => GenericMathProblem[];
}

export interface GenericWorksheetConfig {
  code: GenericToolCode;
  mode: string;
  level: string;
  count: number;
  seed: number;
}
