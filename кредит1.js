function processCredit1Sheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('кредит1');
  var data = sheet.getRange('A1:A' + sheet.getLastRow()).getValues();

  for (var i = 0; i < data.length; i++) {
    var cell = data[i][0];
    if (typeof cell == 'string') {
      var first10Chars = cell.substring(0, 10);
      sheet.getRange(i + 1, 7).setValue(first10Chars); // Записываем данные в столбец G (7)
    }
  }
}
