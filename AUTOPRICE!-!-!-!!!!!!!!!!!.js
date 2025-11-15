function AUTOPRICE11111111() {
  getOzonActions(); // 26,01 а это обновлять я забыл добавить

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('АКЦИИ');
  var lastRowOZON = sheet.getLastRow();
  var sheetHeaders = sheet.getRange("A" + 1 + ":Z" + 1).getValues()[0];
  var ALLdataAKZIA = sheet.getRange("A" + (1 + 1) + ":" + "Z" + lastRowOZON).getValues();

  ALLdataAKZIA = ALLdataAKZIA.filter(function (row) {
    return row.some(cell => cell !== "");
  });

  var dataObjectsAKZIA = {};
  for (var i = 0; i < sheetHeaders.length; i++) {
    dataObjectsAKZIA[sheetHeaders[i]] = [];
  }

  for (var i = 0; i < ALLdataAKZIA.length; i++) {
    for (var j = 0; j < sheetHeaders.length; j++) {
      dataObjectsAKZIA[sheetHeaders[j]].push(ALLdataAKZIA[i][j]);
    }
  }

  var IDakcia = dataObjectsAKZIA['ID акции'].map(Number);
  var IDtovar = dataObjectsAKZIA['ID товара'].map(Number);
  var priceAkcia = dataObjectsAKZIA['Максимальная цена по акции'].map(Number);

  var priceHistory = [];
  reFRESHdata();
  var auto_action_enabled = "ENABLED";
  var minprice;
  var maxprice;
  var old_price;
  var SETprices = [];

  var ARRAYminprice = dataObjects['result.items.min_price']; // Получаем min_price из dataObjects
  var ARRAYmaxprice = dataObjects['result.items.price'];
  var BESTprice60 = dataObjects["BESTprice90"].map(Number);
  var ARRAYprice = dataObjects["result.items.price.marketing_seller_price"].map(Number);

  var ARRAYmin0 = dataObjects["min0"].map(Number);
  var ARRAYminX = dataObjects["minX"].map(Number);

  var UPColumn = sheetHeadersSetup.indexOf("повышение цены") + 1;
  var DOWNColumn = sheetHeadersSetup.indexOf("понижение цены") + 1;
  var ADColumn = sheetHeadersSetup.indexOf("продвижение") + 1;
  var MIN_MAXColumn = sheetHeadersSetup.indexOf("разбежка МИН/МАХ %") + 1;

  // Управление продвижением
  var ADsellX = sheetAUTOsellSetup.getRange(6, ADColumn).getValue();
  var ADsellXAD = sheetAUTOsellSetup.getRange(11, ADColumn).getValue();
  var dataADsellXAD = dataObjects["result.sell" + ADsellXAD].map(Number);

  var UPsellX = sheetAUTOsellSetup.getRange(6, UPColumn).getValue();
  var DOWNsellX = sheetAUTOsellSetup.getRange(6, DOWNColumn).getValue();
  var MIN_MAXX = sheetAUTOsellSetup.getRange(4, MIN_MAXColumn).getValue();
  var SLIVsellX = sheetAUTOsellSetup.getRange(11, DOWNColumn).getValue();

  var UPsell = dataObjects["result.sell" + UPsellX].map(Number);
  var DOWNsell = dataObjects["result.sell" + DOWNsellX].map(Number);
  var ADsell = dataObjects["result.sell" + ADsellX].map(Number);
  var STOK = dataObjects["result.items.stocks.stocks.present"].map(Number);
  var SLIVsell = dataObjects["result.sell" + SLIVsellX].map(Number);

  var XUP = sheetAUTOsellSetup.getRange(8, UPColumn).getValue();
  var percentUP = sheetAUTOsellSetup.getRange(10, UPColumn).getValue();
  var SELL3stopUP = sheetAUTOsellSetup.getRange(12, UPColumn).getValue();

  var sell3 = dataObjects['result.sell3'];
  var sell2 = dataObjects['result.sell2'];
  var XAD = sheetAUTOsellSetup.getRange(8, ADColumn).getValue();

  for (var i = 0; i < IDValues.length; i++) {
    var changeType = "Без изменения";

    // Условие ВВЕРХ
    if (UPsell[i] * XUP > STOK[i] && STOK[i] > 0 && sell3[i] < SELL3stopUP) {
      minprice = Math.round(ARRAYminprice[i] * (1 + percentUP / 100));
      maxprice = Math.round(ARRAYmaxprice[i] * (1 + percentUP / 100));

      if (minprice < ARRAYprice[i]) {
        minprice = ARRAYprice[i] * (1 + percentUP / 100);
        maxprice = minprice * MIN_MAXX;
      }

      if (minprice < ARRAYminX[i]) {
        minprice = ARRAYminX[i];
        maxprice = minprice * MIN_MAXX;
      }

      AKZIAoff(KAB[i], IDValues[i]); // Передача параметров

      old_price = maxprice * 2;

      if (ARRAYprice[i] > minprice) {
        minprice = ARRAYprice[i] * (1 + percentUP / 100);
        maxprice = Math.round(minprice * (1 + percentUP / 100));
        old_price = maxprice * 2;
      }

      var auto_action_enabled = "ENABLED"/// поправил 05,03 чтобы после выхода и поднятия цены  добавлялись в автоакции с "DISABLED"; на ENABLED
      SETprices.push({
        "auto_action_enabled": auto_action_enabled,
        "currency_code": "RUB",
        "min_price": minprice.toString(),
        "offer_id": "",
        "old_price": old_price.toString(),
        "price": maxprice.toString(),
        "price_strategy_enabled": "DISABLED",
        "product_id": IDValues[i]
      });

      var changeType = "ВВЕРХ";
    }

    // Условие ВНИЗ
    if (SLIVsell[i] == 0 && STOK[i] > 0) {
      minprice = Math.round(ARRAYmin0[i]);
      maxprice = Math.round(minprice * MIN_MAXX);
      old_price = maxprice * 2;
      var auto_action_enabled = "ENABLED";
      SETprices.push({
        "auto_action_enabled": auto_action_enabled,
        "currency_code": "RUB",
        "min_price": minprice.toString(),
        "offer_id": "",
        "old_price": old_price.toString(),
        "price": maxprice.toString(),
        "price_strategy_enabled": "DISABLED",
        "product_id": IDValues[i]
      });
      var changeType = "СЛИВ";

      // Добавление товаров в акцию без проверки цены
      var actionPrice = priceAkcia[i]; // Получаем цену акции для текущего товара
      Logger.log("  +i=" + i);
      Logger.log(KAB[i] + "  +i=" + i); // Заменено KABValue[i] на KAB[i]
      добавитьТоварыВАкцию(KAB[i], IDakcia[i], [IDValues[i]], actionPrice); // Заменено actionId на IDakcia[i]

    } else if (DOWNsell[i] == 0 && STOK[i] > 0) {
      minprice = Math.round(BESTprice60[i] * (1 - MIN_MAXX + 1));
      if (minprice < ARRAYminX[i]) {
        minprice = ARRAYminX[i];
      }
      maxprice = Math.round(minprice * MIN_MAXX);
      old_price = maxprice * 2;
      var auto_action_enabled = "ENABLED";
      SETprices.push({
        "auto_action_enabled": auto_action_enabled,
        "currency_code": "RUB",
        "min_price": minprice.toString(),
        "offer_id": "",
        "old_price": old_price.toString(),
        "price": maxprice.toString(),
        "price_strategy_enabled": "DISABLED",
        "product_id": IDValues[i]
      });

      var changeType = "ВНИЗ";

      // Условие для добавления товаров в акцию с проверкой цены
      if (maxprice >= ARRAYminX[i] && STOK[i] > 0) {
        var actionPrice = priceAkcia[i]; // Получаем цену акции для текущего товара
        добавитьТоварыВАкцию(KAB[i], IDakcia[i], [IDValues[i]], actionPrice); // Заменено actionId на IDakcia[i]
      }
    }

    // Возвращение цен к BESTprice60, если пошли продажи
    if (sell2[i] > 0 && STOK[i] > 0 && ARRAYminprice[i] < ARRAYminX[i]) {
      var auto_action_enabled = "ENABLED";
      minprice = Math.round(BESTprice60[i] * (1 - MIN_MAXX + 1));
      if (minprice < ARRAYminX[i]) {
        minprice = ARRAYminX[i];
      }
      maxprice = Math.round(minprice * MIN_MAXX);
      old_price = maxprice * 2;

      AKZIAoff(KAB[i], IDValues[i]); // Передача параметров

      SETprices.push({
        "auto_action_enabled": auto_action_enabled,
        "currency_code": "RUB",
        "min_price": minprice.toString(),
        "offer_id": "",
        "old_price": old_price.toString(),
        "price": maxprice.toString(),
        "price_strategy_enabled": "DISABLED",
        "product_id": IDValues[i]
      });
      Logger.log(SETprices);
      changeType = "Возвращение цен к BESTprice";
    }

    // Условие ПРОДВИЖЕНИЕ
    if (dataADsellXAD[i] == 0) {
      AdOnn(KAB[i], IDSKU[i]);
      var changeType = changeType + " ПРОДВИЖЕНИЕ";
    }

    if (changeType != "Без изменения" && changeType != "Без изменения ПРОДВИЖЕНИЕ") {
      var priceInfo = {
        "date": new Date().toISOString(),
        "IDValues": IDValues[i],
        "ARRAYoffer_id": dataObjects['offer_id'][i],
        "auto_action_enabled": auto_action_enabled,
        "ARRAYmin0": ARRAYmin0[i],
        "ARRAYminX": ARRAYminX[i],
        "ARRAYminprice": ARRAYminprice[i],
        "ARRAYmaxprice": ARRAYmaxprice[i],
        "BESTprice60": BESTprice60[i],
        "ARRAYprice": ARRAYprice[i],
        "minprice": minprice,
        "maxprice": maxprice,
        "changeType": changeType
      };

      priceHistory.push(priceInfo);
    } else {
      var auto_action_enabled = "ENABLED";

      var priceInfo = {
        "date": new Date().toISOString(),
        "IDValues": IDValues[i],
        "ARRAYoffer_id": dataObjects['offer_id'][i],
        "auto_action_enabled": auto_action_enabled,
        "ARRAYmin0": ARRAYmin0[i],
        "ARRAYminX": ARRAYminX[i],
        "ARRAYminprice": ARRAYminprice[i],
        "ARRAYmaxprice": ARRAYmaxprice[i],
        "BESTprice60": BESTprice60[i],
        "ARRAYprice": ARRAYprice[i],
        "minprice": ARRAYminprice[i],
        "maxprice": ARRAYmaxprice[i],
        "changeType": changeType
      };

      priceHistory.push(priceInfo);
    }
  }

  // Перебираем все элементы в priceHistory
  for (var i = 0; i < priceHistory.length; i++) {
    var currentID = priceHistory[i].IDValues; // Текущий ID товара
    var matches = []; // Массив для хранения совпадений

    // Ищем совпадения в IDtovar
    for (var j = 0; j < IDtovar.length; j++) {
      if (IDtovar[j] === currentID) {
        matches.push({ "IDakcia": IDakcia[j], "priceAkcia": priceAkcia[j] });
      }
    }

    // Добавляем совпадения в priceHistory
    for (var k = 0; k < matches.length; k++) {
      priceHistory[i]["IDakcia" + (k + 1)] = matches[k].IDakcia;
      priceHistory[i]["priceAkcia" + (k + 1)] = matches[k].priceAkcia;
    }
  }

  var maxPairCount = Math.max(...priceHistory.map(record => {
    return Object.keys(record).filter(key => key.startsWith("IDakcia")).length;
  }));

  priceHistory.forEach(record => {
    for (var i = 1; i <= maxPairCount; i++) {
      if (!record.hasOwnProperty("IDakcia" + i)) {
        record["IDakcia" + i] = "";
      }
      if (!record.hasOwnProperty("priceAkcia" + i)) {
        record["priceAkcia" + i] = "";
      }
    }
  });

  console.log(JSON.stringify(priceHistory));
  writeToAUTOSellLOG(priceHistory);

  var SETprices = priceHistory.map(record => {
    var maxprice = record.maxprice ? record.maxprice : 0;
    var old_price = maxprice * 2;

    return {
      "auto_action_enabled": record.auto_action_enabled,
      "currency_code": "RUB",
      "min_price": record.minprice ? record.minprice.toString() : "",
      "offer_id": "",
      "old_price": old_price.toString(),
      "price": record.maxprice ? record.maxprice.toString() : "",
      "price_strategy_enabled": "DISABLED",
      "product_id": record.IDValues
    };
  });

  console.log(JSON.stringify(SETprices));
  savePRICES(SETprices);

  priceHistory.forEach((record, index) => {
    var setPrice = SETprices[index];
    console.log(`ARRAYoffer_id: ${record.ARRAYoffer_id}, minprice из priceHistory: ${record.minprice}, maxprice из priceHistory: ${record.maxprice}, changeType из priceHistory: ${record.changeType}, minprice из SETprices: ${setPrice.min_price}, maxprice из SETprices: ${setPrice.price}`);
  });
}



function writeToAUTOSellLOG(data) {
  if (!data || data.length === 0) {
    Logger.log("No data provided to write to AUTOSellLOG");
    return;
  }

  var sheetAUTOSellLOG = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('AUTOSellLOG');
  var lastRow = sheetAUTOSellLOG.getLastRow();
  var nextEmptyRow = lastRow + 1;

  // Получаем все ключи объекта
  var headers = Object.keys(data[0]);

  // Добавляем заголовки, если лист пустой
  if (lastRow === 0) {
    sheetAUTOSellLOG.getRange(1, 1, 1, headers.length).setValues([headers]);
    nextEmptyRow++;
  }

  // Подготавливаем данные для вывода
  var outputData = data.map(function(item) {
    return headers.map(function(header) {
      return item[header] || ''; // Если значение не определено, используем пустую строку
    });
  });

  // Определяем максимальную ширину массива данных на основе заголовков
  var maxColumns = headers.length;

  // Выводим данные в лист AUTOSellLOG
  var range = sheetAUTOSellLOG.getRange(nextEmptyRow, 1, outputData.length, maxColumns);
  range.setValues(outputData);
}




