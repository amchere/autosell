function processSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('кредит');
  var data = sheet.getRange('A1:A' + sheet.getLastRow()).getValues();

  // Используем существующий лист 'кредит1'
  var newSheet = ss.getSheetByName('кредит1');
  var newData = [];

  for (var i = 0; i < data.length; i++) {
    var cell = data[i][0];
    if (typeof cell == 'string') {
      var parts = cell.split('-');
      if (parts.length > 1 && parts[1].trim().startsWith('stas kostenkov:')) {
        newData.push([cell]); // Переносим всю строку данных
      }
    }
  }

  // Проверяем, есть ли новые данные для записи
  if (newData.length > 0) {
    newSheet.getRange(1, 1, newData.length, 1).setValues(newData);
  } else {
    Logger.log('Нет новых данных для записи в лист "кредит1".');
  }
}
