function generateEAN13ForRange() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName("ПОСТАВКА");
  var lastRow = sheet.getLastRow();
  var dataRange = sheet.getRange('A2:A' + lastRow).getValues();

  for (var i = 0; i < dataRange.length; i++) {
    var cellValue = dataRange[i][0];
    if (cellValue) { // Проверяем, не пустая ли ячейка
      // Удаляем префикс 'OZN', если он есть
     // cellValue = cellValue.replace('OZN', '');
      // Добавляем нули в начало строки, пока её длина не достигнет 12 символов
      while (cellValue.length < 12) {
        cellValue = '0' + cellValue;
      }
      // Возвращаем префикс 'OZN' и сохраняем обновлённое значение в ячейке 'E'
      var eanValue = cellValue;
      sheet.getRange('E' + (i + 2)).setValue(eanValue);
      // Генерируем URL для штрих-кода
      var barcodeUrl = 'https://barcode.tec-it.com/barcode.ashx?data=' + eanValue + '&code=EAN13&multiplebarcodes=false&translate-esc=false';
      var image = '=IMAGE("' + barcodeUrl + '")';
      // Устанавливаем формулу для изображения в ячейке 'D'
      sheet.getRange('D' + (i + 2)).setFormula(image);
    }
  }
}
