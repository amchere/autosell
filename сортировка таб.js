
function sort(){
var sheet1Url = "https://docs.google.com/spreadsheets/d/1hhvNaKPJy9kJP9CDPY9VYQ_bjOLXCg_4fgYKm2Jepbk/edit#gid=0";
var sheet2Url = "https://docs.google.com/spreadsheets/d/1N4q3-M9cxJsjplM0u79rH_ukRrOQxHook3JmRrx4hgU/edit#gid=0";
sortSheet1BasedOnSheet2(sheet1Url, sheet2Url);}



function sortSheet1BasedOnSheet2(sheet1Url, sheet2Url) {
  var sheet1 = SpreadsheetApp.openByUrl(sheet1Url).getSheets()[0];
  var sheet2 = SpreadsheetApp.openByUrl(sheet2Url).getSheets()[0];
  
  // Получаем данные из столбца A листа 1, начиная с строки 19
  var sheet1Data = sheet1.getRange(20, 1, sheet1.getLastRow() - 18, sheet1.getLastColumn()).getValues();
  
  // Получаем данные из столбца A листа 2, начиная с строки 11
  var sheet2Data = sheet2.getRange(19, 1, sheet2.getLastRow() - 10, 1).getValues();
  
  // Создаем массив для хранения отсортированных данных
  var sortedData = [];
  
  // Проходимся по данным листа 2 и ищем соответствующие значения в листе 1
  for (var i = 0; i < sheet2Data.length; i++) {
    for (var j = 0; j < sheet1Data.length; j++) {
      if (sheet2Data[i][0] == sheet1Data[j][0]) {
        // Если найдено соответствие, добавляем значение в массив отсортированных данных
        sortedData.push(sheet1Data[j]);
        // Удаляем значение из массива данных листа 1
        sheet1Data.splice(j, 1);
        break;
      }
    }
  }
  
  // Добавляем оставшиеся значения из листа 1 в конец массива отсортированных данных
  sortedData = sortedData.concat(sheet1Data);
  
  // Устанавливаем значения в столбце A листа 1, начиная с строки 19, равными отсортированным данным
  sheet1.getRange(20, 1, sortedData.length, sortedData[0].length).setValues(sortedData);
}

