
function WB() {
  var ColumnWBapikey = sheetHeadersSetup.indexOf("WBapikey") + 1
  console.log(ColumnWBapikey);
  var WBapikey=sheetAUTOsellSetup.getRange(4, ColumnWBapikey).getValue();
        Logger.log("WB"+WBapikey);

 //var columnIndex = sheetHeaders.indexOf(headerName) + 1;


getStocks(WBapikey)
}


function WBProductList() {
       
  var ColumnWBapikey = sheetHeadersSetup.indexOf("WBapikey") + 1
  console.log(ColumnWBapikey);
  var WBapikey=sheetAUTOsellSetup.getRange(4, ColumnWBapikey).getValue();
   Logger.log("WBProductList"+WBapikey);

 //var columnIndex = sheetHeaders.indexOf(headerName) + 1;

RequestobjectID(WBapikey)

}
function RequestobjectID(apiKey1) {
      Logger.log("RequestobjectID"+apiKey1); 
  var payload = {
    "settings": {
      "cursor": {
        "limit": 100
      },
      "filter": {
        "withPhoto": -1
      }
    }
  };
  
  var options = {
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': apiKey1
    },
    payload: JSON.stringify(payload)
  };
  
  var url = "https://suppliers-api.wildberries.ru/content/v2/get/cards/list";
  var response = UrlFetchApp.fetch(url, options);
  
  var data = JSON.parse(response.getContentText());
  console.log(JSON.stringify(data));
  
  if (data.cards && data.cards.length > 0) {
    for (var i = 0; i < data.cards.length; i++) {
      var card = data.cards[i];
      
      // Extract numbers from vendorCode
      var vendorCode = card.vendorCode;
      var matches = vendorCode.match(/\d+/g);
      if (!matches) continue;

      // Check each number in vendorCode for presence in IDSKU
      for (var match of matches) {
        var index = IDSKU.indexOf(Number(match));
        if (index !== -1) {
          var baseRow = index + 1 + onerow;
          
          // Record card details
          for (var key in card) {
            if (typeof card[key] === 'object' && card[key] !== null) {
              for (var subKey in card[key]) {
                var fullKey = key + '.' + subKey;
                if (sheetHeaders.includes(fullKey)) {
                  var column = sheetHeaders.indexOf(fullKey) + 1;
                  sheetOZON.getRange(baseRow, column).setValue(card[key][subKey]);
                }
              }
            } else if (sheetHeaders.includes(key)) {
              var column = sheetHeaders.indexOf(key) + 1;
              sheetOZON.getRange(baseRow, column).setValue(card[key]);
            }
          }

          // Output sizes and skus individually
          for (var j = 0; j < card.sizes.length; j++) {
            var size = card.sizes[j];
            var row = baseRow + j;  // Ensure each size gets its own row

            Logger.log("chrtID: " + size.chrtID);
            Logger.log("techSize: " + size.techSize);
            Logger.log("skus: " + size.skus.join(", "));

            // Output size data
            if (sheetHeaders.includes("techSize")) {
              var column = sheetHeaders.indexOf("techSize") + 1;
              sheetOZON.getRange(row, column).setValue(size.techSize);
            }
            if (sheetHeaders.includes("skus")) {
              var column = sheetHeaders.indexOf("skus") + 1;
              sheetOZON.getRange(row, column).setValue(size.skus.join(", "));
            }
          }
        }
      }
    }
  }
  return data;
}


//////////////////////////////////////остатки
function getStocks(apiKey1) {
    Logger.log("getStocks"+apiKey1); 
var skus = dataObjects['skus'];

  // Получаем данные от LOGplan()
  var warehouseData = JSON.parse(LOGplan(apiKey1));
  var warehouseList = warehouseData.response.data.warehouseList; // Получаем список складов

  // Получаем данные от API Wildberries
  var date = new Date();
  var dateFrom = Utilities.formatDate(date, Session.getScriptTimeZone(), "yyyy-MM-dd");
  var url = "https://statistics-api.wildberries.ru/api/v1/supplier/stocks?dateFrom=" + "2019-06-20";
  var response = UrlFetchApp.fetch(url, {
    headers: {
      Authorization: apiKey1
    }
  });
  var data = JSON.parse(response.getContentText());
 Logger.log(data)
  // Создаем объект для хранения сумм quantity по barcode
  var quantitiesByItem = {};
  
  // Проходим через данные от API и суммируем значения quantity по barcode
  for (var j = 0; j < data.length; j++) {
    var itemKey = data[j].barcode;
    if (quantitiesByItem[itemKey] === undefined) {
      quantitiesByItem[itemKey] = data[j];
      quantitiesByItem[itemKey].warehouseNames = [data[j].warehouseName + " (" + data[j].quantity + ")"];
    } else {
      quantitiesByItem[itemKey].quantity += data[j].quantity;
      quantitiesByItem[itemKey].warehouseNames.push(data[j].warehouseName + " (" + data[j].quantity + ")");
    }
  }

  // Выводим результаты в лист Google Таблицы
  for (var itemKey in quantitiesByItem) {
    var item = quantitiesByItem[itemKey];
    // Находим соответствующую строку в Google Таблице
    var rowIndex = 1 + onerow + skus.indexOf(Number(itemKey));
    if (rowIndex !== onerow) {
      // Обновляем данные в этой строке
      for (var key in item) {
        if (sheetHeaders.includes(key)) {
          var column = sheetHeaders.indexOf(key) + 1;
          sheetOZON.getRange(rowIndex, column).setValue(item[key]);
          if (key === "quantity") {
            sheetOZON.getRange(rowIndex, column).setComment(item.warehouseNames.join(", "));
            // Находим соответствующий boxDeliveryBase для warehouseName
            var warehouse = warehouseList.find(function(wh) {
              return wh.warehouseName === item.warehouseName;
            });
            if (warehouse && item.quantity>0) {
              // Умножаем количество товара на boxDeliveryBase и выводим в столбец "ЛОГИСТИКА WB ПЛАН"
              var logisticsPlan = item.quantity * parseFloat(warehouse.boxDeliveryBase)/item.quantity;
              var logisticsPlanColumn = sheetHeaders.indexOf("ЛОГИСТИКА WB ПЛАН") + 1;
              sheetOZON.getRange(rowIndex, logisticsPlanColumn).setValue(logisticsPlan);
            }
          }
        }
      }
    }



  }

  // Ищем совпадение имени склада в headerRow и записываем boxDeliveryBase для этого склада
  for (var i = 0; i < warehouseList.length; i++) {
    var warehouseName = warehouseList[i].warehouseName;
    var warehouseColumn = sheetHeaders.indexOf(warehouseName);
    if (warehouseColumn !== -1) {
      for (var row = 1 + onerow; row <= lastRow; row++) {
        sheetOZON.getRange(row, warehouseColumn + 1).setValue(warehouseList[i].boxDeliveryBase);
      }
    }
  }
  myPRICE(apiKey1)
}


//////////////////////////////цены

function myPRICE(apiKey1) {
    Logger.log("myPRICE"+apiKey1);
  var startRow = onerow;
  var url = "https://discounts-prices-api.wildberries.ru/api/v2/list/goods/filter?limit=1000&offset=0";
  var response = UrlFetchApp.fetch(url, {
    headers: {
      Authorization: apiKey1
    }
  });
  var data = JSON.parse(response.getContentText());
  Logger.log(data);

  // Определение nmIds
   var nmIds = dataObjects['nmID'].map(Number);

  // Находим индексы столбцов Price, Discount и sellPrice
  var priceColumn = sheetHeaders.indexOf('WBPrice') + 1;
  var discountColumn = sheetHeaders.indexOf('WBDiscount') + 1;
  var sellPriceColumn = sheetHeaders.indexOf('WBsellPrice') + 1;

  for (var i = 0; i < data.data.listGoods.length; i++) {
    var item = data.data.listGoods[i];
    var nmId = item.nmID;
    var price = item.sizes[0].price;
    var discount = item.discount;
    var sellPrice = Math.round(price / 100 * (100 - discount));

    // Запись данных в таблицу
    var rowIndex = nmIds.indexOf(nmId) + startRow + 1;
    if (rowIndex !== startRow) {
    sheetOZON.getRange(rowIndex, priceColumn).setValue(price);
    sheetOZON.getRange(rowIndex, discountColumn).setValue(discount);
    sheetOZON.getRange(rowIndex, sellPriceColumn).setValue(sellPrice);
  }
  }

  Logger.log(data);
  sendPRISE()
}


function sendPRISE() {
  var ColumnWBapikey = sheetHeadersSetup.indexOf("WBapikey") + 1;
  var apiKey1 = sheetAUTOsellSetup.getRange(4, ColumnWBapikey).getValue();
  Logger.log("sendPRISE" + apiKey1);

  var coefColumn = sheetHeadersSetup.indexOf("Коэф цены от ОЗОН") + 1;
  var priceCoefficient = parseFloat(sheetAUTOsellSetup.getRange(3, coefColumn).getValue());
  Logger.log("Коэффициент цены: " + priceCoefficient);

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("OZON");
  var lastRow = sheet.getLastRow();

  var nmIDColumn = sheetHeaders.indexOf("nmID") + 1;
  var wbSellPriceColumn = sheetHeaders.indexOf("WBPrice") + 1;
  var wbDiscountColumn = sheetHeaders.indexOf("WBDiscount") + 1;

  var nmIds = sheet.getRange(21, nmIDColumn, lastRow - 20, 1).getValues().flat().map(Number).filter(Boolean);
  var prices = sheet.getRange(21, wbSellPriceColumn, lastRow - 20, 1).getValues().flat().map(Number).filter(Boolean);
  var discounts = sheet.getRange(21, wbDiscountColumn, lastRow - 20, 1).getValues().flat().map(Number).filter(Boolean);

  Logger.log("nmIDs: " + JSON.stringify(nmIds));
  Logger.log("Prices: " + JSON.stringify(prices));
  Logger.log("Discounts: " + JSON.stringify(discounts));

  var payloadData = [];
  var processedNmIds = new Set();

  for (var i = 0; i < nmIds.length; i++) {
    if (nmIds[i] && prices[i] !== undefined && discounts[i] !== undefined && !processedNmIds.has(nmIds[i])) {
      var adjustedPrice = prices[i] * priceCoefficient;  // Корректировка цены с учетом коэффициента
      payloadData.push({
        "nmID": nmIds[i],
        "price": adjustedPrice,
        "discount": discounts[i]
      });
      processedNmIds.add(nmIds[i]);
    } else {
      Logger.log("Проблема с данными или дублирование: nmID=" + nmIds[i] + ", price=" + prices[i] + ", discount=" + discounts[i]);
    }
  }

  var payload = { "data": payloadData };
  Logger.log("payload: " + JSON.stringify(payload));

  if (payloadData.length > 0) {
    var options = {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': apiKey1
      },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };

    var url = "https://discounts-prices-api.wildberries.ru/api/v2/upload/task";
    var response = UrlFetchApp.fetch(url, options);
    Logger.log(response.getContentText());
  } else {
    Logger.log("Нет корректных данных для отправки.");
  }
}






function LOGplan(apiKey1) {
    Logger.log("LOGplan"+apiKey1); 
  var date = Utilities.formatDate(new Date(), "GMT", "yyyy-MM-dd");
  var url = "https://common-api.wildberries.ru/api/v1/tariffs/box?date=" + date;
  var options = {
    method: 'get',
    headers: {
      'Authorization': apiKey1
    }
  };
  var response = UrlFetchApp.fetch(url, options);
  Logger.log(response.getContentText());
return response

}










