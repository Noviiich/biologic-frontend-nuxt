import { changeMargins } from './changePrintOptions';
import createExcel from './createExcel';
import downloadXLSX from './downloadXLSX';
import { protocolMargins } from './printMargins';
import { protocolParameters } from './protocolParametrs';

type CreateExcelResult = Awaited<ReturnType<typeof createExcel>>;
type Worksheet = CreateExcelResult['sheet'];
type Workbook = CreateExcelResult['workbook'];

type ProtocolCellStyle = Record<string, unknown>;

type ProtocolCellParams = {
  row?: number;
  style?: ProtocolCellStyle;
  [key: string]: unknown;
};

type ProtocolParameters = Record<string, ProtocolCellParams>;

export type ProtocolItem = {
  id: string | number;
  modified: string;
  zakl_id: string | number;
};

export type ProtocolZakl = {
  name?: string | null;
  text?: string | null;
};

export type ProtocolSample = {
  name: string;
  napr_id?: string | number | null;
};

export type CreateProtocolReportParams = {
  item: ProtocolItem;
  zakls: Record<string | number, ProtocolZakl | undefined>;
  selectedObrs: ProtocolSample[];
};

const FONT_NAME = 'Times New Roman';

const COLUMN_WIDTH = 3.25;

const ROW_HEIGHT: Record<number, number> = {
  2: 6,
  4: 1.5,
  6: 5.25,
  8: 3,
  10: 3.75,
  12: 4.5,
  15: 11.25,
};

const MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

export function formatProtocolDate(dateString?: string | null): string {
  if (!dateString) return '-';

  const date = dateString.split(' ')[0];

  if (!date) {
    return dateString;
  }

  const [day, month, year] = date.split('.');

  if (!day || !month || !year) {
    return dateString;
  }

  const monthName = MONTHS[Number(month) - 1];

  if (!monthName) {
    return dateString;
  }

  return `${day} «${monthName}» ${year} г.`;
}

function getStaticData(params: CreateProtocolReportParams): string[] {
  const { item, selectedObrs } = params;

  return [
    'Для внутреннего пользования',
    'ФЕДЕРАЛЬНАЯ СЛУЖБА ОХРАНЫ РОССИЙСКОЙ ФЕДЕРАЦИИ',
    'ЦЕНТР БИОЛОГИЧЕСКОЙ БЕЗОПАСНОСТИ УМО СХО ФСО РОССИИ',
    formatProtocolDate(item.modified),
    `ПРОТОКОЛ ЛАБОРАТОРНЫХ ИССЛЕДОВАНИЙ № ${item.id}`,
    `проб образцов, поступивших в лабораторию ${formatProtocolDate(item.modified)}`,
    'По направлению:',
    `${selectedObrs[0]?.napr_id ?? '-'}`,
    'Объект:',
    '106',
  ];
}

function getConclusionData(params: CreateProtocolReportParams): string[] {
  const { item, zakls } = params;

  return [
    'ЗАКЛЮЧЕНИЕ:',
    `${zakls[item.zakl_id]?.text ?? '-'}`,
    'Нач. 4 отд.',
    'Petrov',
    'Нач. 6 отд.',
    'Novikoff',
    'Нач. Центра',
    'Nemiroff',
  ];
}

export function getProtocolData(params: CreateProtocolReportParams): string[] {
  const staticData = getStaticData(params);

  const sampleData = params.selectedObrs.map((sample, index) => {
    return `№ ${index + 1} ${sample.name}`;
  });

  return [
    ...staticData.slice(0, 10),
    ...sampleData,
    ...staticData.slice(10),
  ];
}

function changeColumnWidth(
  sheet: Worksheet,
  width: number,
  startColumn = 1,
  endColumn = 30,
): void {
  for (let columnNumber = startColumn; columnNumber <= endColumn; columnNumber += 1) {
    sheet.getColumn(columnNumber).width = width;
  }
}

function changeRowHeight(sheet: Worksheet, height: Record<number, number>): void {
  Object.entries(height).forEach(([rowNumber, rowHeight]) => {
    sheet.getRow(Number(rowNumber)).height = rowHeight;
  });
}

function isCellRange(cells: string): boolean {
  return cells.includes(':');
}

function getFirstCell(cells: string): string {
  const firstCell = cells.split(':')[0];

  if (!firstCell) {
    throw new Error(`Некорректный адрес ячейки: ${cells}`);
  }

  return firstCell;
}

function withDefaultFont(style: ProtocolCellStyle = {}): ProtocolCellStyle {
  const font =
    typeof style.font === 'object' && style.font !== null
      ? (style.font as Record<string, unknown>)
      : {};

  return {
    ...style,
    font: {
      ...font,
      name: FONT_NAME,
    },
  };
}

function writeCellsBlock(
  sheet: Worksheet,
  parameters: ProtocolParameters,
  startIndex: number,
  count: number,
  values: string[],
): void {
  const cellsList = Object.keys(parameters).slice(startIndex, startIndex + count);

  cellsList.forEach((cells, index) => {
    const cellParameters = parameters[cells];

    if (!cellParameters) return;

    if (isCellRange(cells)) {
      sheet.mergeCells(cells);
    }

    const currentCell = sheet.getCell(getFirstCell(cells));

    currentCell.value = values[index] ?? '';
    currentCell.style = withDefaultFont(cellParameters.style) as typeof currentCell.style;
  });
}

function writeSamples(sheet: Worksheet, samples: ProtocolSample[]): void {
  samples.forEach((sample, index) => {
    const rowIndex = 17 + index;
    const currentCell = sheet.getCell(`A${rowIndex}`);

    currentCell.value = `№ ${index + 1} ${sample.name}`;
    currentCell.style = {
      font: {
        name: FONT_NAME,
        size: 12,
      },
      alignment: {
        vertical: 'middle',
        horizontal: 'left',
      },
    } as typeof currentCell.style;
  });
}

export function shiftProtocolParameters<T extends ProtocolParameters>(
  parameters: T,
  shiftBy: number,
): T {
  const shiftedParameters = {} as T;

  Object.entries(parameters).forEach(([cells, cellParameters]) => {
    const shiftedRange = cells.split(':').map((cell) => {
      const match = cell.match(/^([A-Z]+)(\d+)$/);

      if (!match) {
        return cell;
      }

      const [, column, row] = match;

      return `${column}${Number(row) + shiftBy}`;
    });

    const shiftedCells = shiftedRange.join(':');

    shiftedParameters[shiftedCells as keyof T] = {
      ...cellParameters,
      row:
        typeof cellParameters.row === 'number'
          ? cellParameters.row + shiftBy
          : cellParameters.row,
    } as T[keyof T];
  });

  return shiftedParameters;
}

export async function createProtocolReport(
  params: CreateProtocolReportParams,
): Promise<Workbook> {
  const { workbook, sheet } = await createExcel();

  const typedProtocolParameters = protocolParameters as ProtocolParameters;

  changeColumnWidth(sheet, COLUMN_WIDTH);
  changeRowHeight(sheet, ROW_HEIGHT);
  changeMargins(sheet, protocolMargins);

  writeCellsBlock(sheet, typedProtocolParameters, 0, 10, getStaticData(params));

  writeSamples(sheet, params.selectedObrs);

  const shiftedProtocolParameters = shiftProtocolParameters(
    typedProtocolParameters,
    params.selectedObrs.length,
  );

  writeCellsBlock(sheet, shiftedProtocolParameters, 10, 8, getConclusionData(params));

  return workbook;
}

export async function downloadProtocolReport(
  title: string,
  params: CreateProtocolReportParams,
): Promise<void> {
  const workbook = await createProtocolReport(params);

  downloadXLSX(title, workbook);
}
