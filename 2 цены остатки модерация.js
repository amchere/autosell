function STOK() {
  reFRESHdata();
  var offerIdIndex = sheetHeaders.indexOf('offer_id');
  if (offerIdIndex !== -1) {
    // Clear all comments and set font color to black
    for (var i = onerow + 1; i <= lastRowOZON; i++) {
      var cell = sheetOZON.getRange(i, offerIdIndex + 1);
      cell.clearNote();
      cell.setFontColor('black');
    }
  }

  for (var A = 0; A < lastRowApikey - 2; A++) {
    var url = 'https://api-seller.ozon.ru/v3/product/info/list';
    var headers = {
      'Content-Type': 'application/json',
      'Client-Id': Clientid[A][0],
      'Api-Key': Apikey[A][0]
    };

    Logger.log("dataObjects[product_id]   " + dataObjects["product_id"]);

    var data1 = {
      "offer_id": [],
      "product_id": dataObjects["product_id"],
      "sku": []
    };

    var options = {
      'method': 'post',
      'headers': headers,
      'payload': JSON.stringify(data1),
      'muteHttpExceptions': true
    };

    var data = callOZON(url, options);
    var parsedData = JSON.parse(JSON.stringify(data));

    Logger.log("parsedData   " + JSON.stringify(parsedData));

    // Проверка наличия данных
    if (parsedData && parsedData.items) {
      var items = parsedData.items;
      var itemToLog = items.find(item => item.id === 1032880575);
      if (itemToLog) {
        Logger.log(itemToLog);
      } else {
        Logger.log('Item with id 1032880575 not found');
      }

      logItemDetails(parsedData);

      items.forEach(function(item) {
        // Если есть ошибки, обработайте их здесь
        if (item.errors && item.errors.length > 0) {
          item.errors.forEach(function(error) {
            if (error.description) {
              var idRow = IDValues.indexOf(item.id) + onerow + 1;
              if (idRow <= lastRowOZON) {
                var cell = sheetOZON.getRange(idRow, offerIdIndex + 1);
                cell.setNote(error.description);
                cell.setFontColor('red');  // Set font color to red when adding a comment
              }
            }
          });
        }
      });
    } else {
      Logger.log("No items found in the response or response is invalid.");
    }



        // Модифицируем данные перед передачей в findKeysAndFormArrays!!!!!!!!!!!!!!!!
    var modifiedData = {
      result: {
        items: parsedData.items
      }
    };

    var allOutputArrays = findKeysAndFormArrays(modifiedData);
 logUniqueKeys(modifiedData)

   // var allOutputArrays = findKeysAndFormArrays(data);
  }

  Logger.log("allOutputArrays   " + JSON.stringify(allOutputArrays));
    Logger.log("allOutputArrays   " + (allOutputArrays));
    Logger.log("allOutputArrays: " + JSON.stringify(allOutputArrays, null, 2));
if (Object.keys(allOutputArrays).length > 0) {
  Logger.log("allOutputArrays: " + JSON.stringify(allOutputArrays, null, 2));
} else {
  Logger.log("allOutputArrays is empty.");
}

  writeToSheet(allOutputArrays);
}

function logItemDetails(data) {
  var items = data.items;
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var index = IDValues.indexOf(item.id);
    if (index !== -1) {
      // Получаем sku из первого элемента массива sources (если он существует)
      var sku = item.sources && item.sources.length > 0 ? item.sources[0].sku : "N/A";
      console.log('id: ' + item.id + ', index in IDValues: ' + index + ', sku: ' + sku);

      // Записываем sku в соответствующую колонку
      if (sku !== "N/A") {
        var columnIndex = sheetHeaders.indexOf('result.items.sku') + 1;
        sheetOZON.getRange(onerow + 1 + index, columnIndex).setValue(sku);
      }
    }
  }
}