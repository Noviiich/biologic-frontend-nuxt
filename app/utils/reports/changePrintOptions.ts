import type ExcelJS from 'exceljs'

export interface ExcelMargins {
  left: number
  right: number
  top: number
  bottom: number
  header: number
  footer: number
}

/**
 * Устанавливает поля страницы Excel.
 */
export function changeMargins(
  sheet: ExcelJS.Worksheet,
  margin: ExcelMargins,
): void {
  sheet.pageSetup.margins = {
    left: margin.left,
    right: margin.right,
    top: margin.top,
    bottom: margin.bottom,
    header: margin.header,
    footer: margin.footer,
  }
}

/**
 * Устанавливает масштаб печати в процентах.
 */
export function changeScale(
  sheet: ExcelJS.Worksheet,
  printScale: number,
): void {
  sheet.pageSetup.scale = printScale
}

/**
 * Устанавливает область печати, например "A1:D10".
 */
export function changePrintArea(
  sheet: ExcelJS.Worksheet,
  area: string,
): void {
  sheet.pageSetup.printArea = area
}

/**
 * Включает или отключает настройку "Разместить на одной странице по ширине".
 */
export function changeFitToWidth(
  sheet: ExcelJS.Worksheet,
  parameter: boolean,
): void {
  sheet.pageSetup.fitToPage = parameter
  sheet.pageSetup.fitToWidth = parameter ? 1 : 0
}