import ExcelJS from 'exceljs'
/**
 * Создает новый Excel-файл и возвращает workbook и sheet.
 * @returns {Promise<{workbook: ExcelJS.Workbook, sheet: ExcelJS.Sheet}>}
 */
export default async function createExcel() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Страница 1", {
    pageSetup: { paperSize: 9 },
  });
  return { workbook, sheet };
}
