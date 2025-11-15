
function cleanAndCompareCSV() {
  // Имена файлов в Google Drive
  var file2Id = '1edSUcVR-4teLTDxr_I2atAsYJN3NjtYo'; // Замените на ID вашего файла
  var file1Id = '1bkeJwybyGnkkgrSfLH_IKHlvFssJAo2j';
  
  // Получаем содержимое файлов
  var file1 = DriveApp.getFileById(file1Id).getBlob().getDataAsString('CP1251');
  var file2 = DriveApp.getFileById(file2Id).getBlob().getDataAsString('CP1251');
  
  // Чистим данные: заменяем точки с запятой на запятые
  file1 = file1.replace(/;/g, ',');
  file2 = file2.replace(/;/g, ',');
  
  // Преобразуем CSV в массивы
  var rows1 = Utilities.parseCsv(file1);
  var rows2 = Utilities.parseCsv(file2);
  
  // Создаем новый Google Sheet для результатов
  var ss = SpreadsheetApp.create('Comparison Results');
  var sheet = ss.getActiveSheet();
  
  // Записываем заголовки из первого файла
  var headers1 = rows1[0];
  var headers2 = rows2[0];
  sheet.appendRow(headers1);
  
  // Индекс столбца "Ссылка 1688" в первом и втором файле
  var linkIndex1 = headers1.indexOf('Ссылка 1688');
  var linkIndex2 = headers2.indexOf('Ссылка 1688');
  
  // Сравниваем строки и добавляем комментарии
  for (var i = 1; i < rows1.length; i++) {
    var link1 = rows1[i][linkIndex1];
    var row2 = rows2.find(function(row) {
      return row[linkIndex2] === link1;
    });
    
    if (row2) {
      for (var j = 0; j < headers1.length; j++) {
        var header = headers1[j];
        var cellValue1 = rows1[i][j];
        var cellValue2 = row2[headers2.indexOf(header)];
        
        var cell = sheet.getRange(i + 1, j + 1);
        cell.setValue(cellValue1);
        
        if (cellValue1 === cellValue2) {
          cell.setComment('Совпадает');
          cell.setBackground('green');
        } else {
          cell.setComment('Не совпадает');
          cell.setBackground('yellow');
        }
      }
    } else {
      for (var j = 0; j < headers1.length; j++) {
        var cell = sheet.getRange(i + 1, j + 1);
        cell.setValue(rows1[i][j]);
        cell.setComment('Не совпадает');
        cell.setBackground('yellow');
      }
    }
  }
}
