function logUniqueclusters(data, path = []) {
  var uniqueKeys = [];
  processObject(data);

  function processObject(obj, path = []) {
    for (var key in obj) {
      var newPath = path.concat(key);
      var newKey = newPath.join('.');
      var lastPart = newKey.substring(newKey.indexOf('.clusters.'));
      if (!uniqueKeys.includes(lastPart) && newKey.includes('.clusters.')) {
        uniqueKeys.push(lastPart);
      }
      if (Array.isArray(obj[key])) {
        obj[key].forEach(item => {
          if (typeof item === 'object') {
            processObject(item, newPath);
          }
        });
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        processObject(obj[key], newPath);
      }
    }
  }

  // Вывод уникальных ключей в лог и добавление их в таблицу
  uniqueKeys.forEach(function(key) {
    console.log(key);
    var spreadsheet = SpreadsheetApp.openByUrl(openByUrl);
var sheetOZON = spreadsheet.getSheetByName("OZON");
    // Добавление нового столбца
    sheetOZON.insertColumnAfter(sheetOZON.getLastColumn());

    // Запись данных о кластере в новый столбец
    var range = sheetOZON.getRange(onerow, sheetOZON.getLastColumn()+1);
  
    range.setValue("result"+key);
  });
}
