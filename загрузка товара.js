function getProductList(A) {
  reFRESHdata();
 // var A=0/////////////////////////
  spreadsheet.toast('получаем товары',"кабинет"+ A, 3); 

  const url = "https://api-seller.ozon.ru/v3/product/list";
  const headers = {
    "Content-Type": "application/json",
    "Client-Id": Clientid[A][0],
    "Api-Key": Apikey[A][0]
  };
  const payload = {
    "filter": { "visibility": "ALL" },
    "last_id": "",
    "limit": 1000
  };
  const options = {
    "method": "POST",
    "headers": headers,
    "payload": JSON.stringify(payload),
    'muteHttpExceptions': true
  };
  var data = callOZON(url, options);
  Logger.log(data);
  var allItems = [];
  allItems = allItems.concat(data.result.items);





//Logger.log(typeof IDValues[0]);
//Logger.log(typeof item.product_id);
  // Remove items from allItems if product_id exists in IDValues
  allItems = allItems.filter(item => !IDValues.includes(item.product_id));

 Logger.log(data);
  var checkboxesArray = [];
  
  for (var j = 0; j < allItems.length; j++) {
    var item = allItems[j];
    item.KAB = A;
    checkboxesArray.push([true, true, true, true]);
  }

  writeMetricsToSheet(allItems);

  var numRowsToAdd = lastRowOZON + allItems.length - sheetOZON.getLastRow();
  if (numRowsToAdd > 0) {
    sheetOZON.insertRowsAfter(sheetOZON.getLastRow(), numRowsToAdd);
  }

  // Insert checkboxes for all rows at once
  sheetOZON.getRange("C" + (lastRowOZON +1) + ":F" + (lastRowOZON + allItems.length)).insertCheckboxes().setValues(checkboxesArray);
  // Set the width of columns C, D, E and F to 10
  for (var i = 3; i <= 6; i++) {
    sheetOZON.setColumnWidth(i, 12);
  }
}








function writeMetricsToSheet(data) {
  // Вспомогательная функция для подсчета всех ключей в объекте, включая вложенные
  function countKeys(obj) {
    var count = 0;
    for (var k in obj) {
      count++;
      if (typeof obj[k] === 'object' && obj[k] !== null) {
        count += countKeys(obj[k]);
      }
    }
    return count;
  }

  // Вспомогательная функция для извлечения значения из вложенного объекта
  function getValueFromObject(obj, key) {
    var value;
    for (var k in obj) {
      if (k === key) {
        return obj[k];
      } else if (typeof obj[k] === 'object' && obj[k] !== null) {
        value = getValueFromObject(obj[k], key);
        if (value !== undefined) {
          Logger.log(value)
          return value;
        }
      }
    }
  }

  // Функция для поиска массива в объекте
  function findArrayInObject(obj) {
    if (Array.isArray(obj)) {
      return obj;
    }
    for (var key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        var result = findArrayInObject(obj[key]);
        if (result) {
          return result;
        }
      }
    }
    return null;
  }

  // Использование функции
  var items = findArrayInObject(data);
  if (!items) {
    throw new Error("No array found in data");
  }

  // Создаем массив для хранения данных, которые будут записаны на лист
  var outputData = [];

  // Перебираем каждый элемент в данных
  for (var i = 0; i < items.length; i++) {
    var item = items[i];

    // Создаем массив для хранения данных для текущего элемента
    var outputRow = [];

    // Перебираем каждый заголовок
    Logger.log(sheetHeaders.length)
    for (var j = 0; j < sheetHeaders.length; j++) {
      var header = sheetHeaders[j];
      var value = getValueFromObject(item, header);
      outputRow.push(value !== undefined ? value : "");
    }

    // Добавляем outputRow в outputData
    outputData.push(outputRow);
  }

  // Проверяем, есть ли данные для записи
  if (outputData.length > 0 && outputData[0].length > 0) {
    // Записываем outputData на лист за один раз
    sheetOZON.getRange(lastRowOZON + 1, 1, outputData.length, outputData[0].length).setValues(outputData);
  }
}





















