
//var campaignObjectsForSelectedSKU= [{"id":"6307134"},{"id":"8827209"}]
// КАЖЕТСЯ НАДО ГЛОБ ПЕРЕМЕННЫЕ СОХРАНЯТЬ ИЛИ МБ ФРЕШ ДЕЛАТЬ И В ДАЛЬНЕЙШЕМ УДАЛЯТЬ ТРИГЕРЫ ПРИ ВОЗОБНОВЛЕНИИ, не дело в продолжении цмкла
var metricsSum = {};

function fetchStatisticsReport(campaignObjectsForSelectedSKU) {
  var tokens = TOKEN(); // Получаем массив токенов
  var properties = PropertiesService.getScriptProperties();
  var startTime = new Date().getTime(); // Сохраняем начальное время выполнения функции
   Logger.log('startTime'+startTime);
   Logger.log('new Date().getTime()'+new Date().getTime());

  for (var t = 0; t < tokens.length; t++) {
    var accessTokenValue = tokens[t]; // Берем каждый токен по очереди

    Logger.log('fetchStatisticsReport ');
    Logger.log('campaignObjectsForSelectedSKU' + campaignObjectsForSelectedSKU.map(function(campaignObject) {
      return campaignObject.id;
    }));

    // Get the current date and the date 60 days ago млжно 62 я проверил!
    var currentDate = new Date();
    var pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 60);
    Logger.log('fetchStatisticsReport ' + currentDate);
    Logger.log('fetchStatisticsReport ' + pastDate);
 var elapsedTime = new Date().getTime() - startTime;
          Logger.log("new Date().getTime() - startTime: " + elapsedTime );
    // Format the dates in YYYY-MM-DD format
    var dateTo = currentDate.toISOString().split('T')[0];
    var dateFrom = pastDate.toISOString().split('T')[0];

    // Prepare the payload with all campaign objects
    var postOptions = {
      'method': 'POST',
      'headers': {
        'Authorization': "Bearer " + accessTokenValue,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        "muteHttpExceptions": true
      },
      'payload': JSON.stringify({
        "campaigns": campaignObjectsForSelectedSKU.map(function(campaignObject) {
          return campaignObject.id;
        }),
        "dateFrom": dateFrom,
        "dateTo": dateTo,
        "groupBy": "DATE"
      })
    };

    var response;
    while (true) {
      try {
        response = UrlFetchApp.fetch('https://api-performance.ozon.ru:443/api/client/statistics/json', postOptions);
        var data = JSON.parse(response.getContentText());
        if (response.getResponseCode() == 429) {
          Logger.log('Превышен лимит активных запросов. Ждем 1 секунду...');
          Utilities.sleep(1000);

          var elapsedTime = new Date().getTime() - startTime;
          Logger.log("new Date().getTime() - startTime: " + elapsedTime / 1000 + " секунд");

          if (elapsedTime > 1 * 60 * 1000) {
            // Save state
            properties.setProperty('campaigns', JSON.stringify(campaignObjectsForSelectedSKU));
            properties.setProperty('accessTokenValue', accessTokenValue);
            properties.setProperty('currentTokenIndex', t);
            // Create a trigger to resume after 5 minutes
            ScriptApp.newTrigger('resumeFetchStatisticsReport')
              .timeBased()
              .after(5 * 60 * 1000)
              .create();

            return; // Выход из цикла for
          }
        } else {
          break;
        }
      } catch (e) {
        Logger.log('Ошибка при получении отчета fetchStatisticsReport: ' + e.message);
        if (e.message.includes("429")) {
          Logger.log('Превышен лимит активных запросов. Ждем 1 секунду...');
          Utilities.sleep(1000);

          var elapsedTime = new Date().getTime() - startTime;
          Logger.log("new Date().getTime() - startTime: " + elapsedTime / 1000 + " секунд");

          if (elapsedTime > 1 * 60 * 1000) {
            // Save state
            properties.setProperty('campaigns', JSON.stringify(campaignObjectsForSelectedSKU));
            properties.setProperty('accessTokenValue', accessTokenValue);
            properties.setProperty('currentTokenIndex', t);
            // Create a trigger to resume after 5 minutes
            ScriptApp.newTrigger('resumeFetchStatisticsReport')
              .timeBased()
              .after(5 * 60 * 1000)
              .create();

             return; // Выход из цикла for
          }
        } else {
          break;
        }
      }
    }
    if (response) {
      fetchReports(data.UUID, accessTokenValue, startTime, t); // Передаем начальное время и индекс токена в функцию fetchReports
    }
    logMetricsSum(metricsSum);
  }
}

function fetchReports(reportId, accessTokenValue, startTime, t) { // Добавляем параметры startTime и t
  Logger.log('fetchReports ');
  var getOptions = {
    'method': 'GET',
    'headers': {
      'Authorization': "Bearer " + accessTokenValue,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      "muteHttpExceptions": true
    },
  };

  var data;
  do {
    try {
      var response = UrlFetchApp.fetch('https://api-performance.ozon.ru:443/api/client/statistics/' + reportId, getOptions);
      data = JSON.parse(response.getContentText());
      var elapsedTime = new Date().getTime() - startTime;
      Logger.log("new Date().getTime() - startTime: " + elapsedTime / 1000 + " секунд");
      if (data.state !== "OK") {
        Logger.log("Отчет еще не готов. Ждем 2 секунды...fetchReports" + response);
        SpreadsheetApp.getActiveSpreadsheet().toast('getCampaign Отчет еще не готов. Ждем 2 секунды', 'Status', 1);
        Utilities.sleep(2000);

        elapsedTime = new Date().getTime() - startTime;
        Logger.log("new Date().getTime() - startTime: " + elapsedTime / 1000 + " секунд");

        if (elapsedTime > 1 * 60 * 1000) {
          // Save state
          var properties = PropertiesService.getScriptProperties();
          properties.setProperty('reportId', reportId);
          properties.setProperty('accessTokenValue', accessTokenValue);
          properties.setProperty('currentTokenIndex', t);
          // Create a trigger to resume after 5 minutes
          ScriptApp.newTrigger('resumeFetchReports')
            .timeBased()
            .after(5 * 60 * 1000)
            .create();

          return;
        }
      }
    } catch (e) {
      Logger.log('Ошибка при проверке статуса отчета fetchReports: ' + e.message);
      SpreadsheetApp.getActiveSpreadsheet().toast('getCampaign Превышен лимит запросов в минуту. Ждем 2 секунды...', 'Status', 1);
      Logger.log("Превышен лимит запросов в минуту. Ждем 2 секунды...");
      Utilities.sleep(2000);

      elapsedTime = new Date().getTime() - startTime;
      Logger.log("new Date().getTime() - startTime: " + elapsedTime / 1000 + " секунд");

      if (elapsedTime > 1 * 60 * 1000) {
        // Save state
        var properties = PropertiesService.getScriptProperties();
        properties.setProperty('reportId', reportId);
        properties.setProperty('accessTokenValue', accessTokenValue);
        properties.setProperty('currentTokenIndex', t);
        // Create a trigger to resume after 5 minutes
        ScriptApp.newTrigger('resumeFetchReports')
          .timeBased()
          .after(5 * 60 * 1000)
          .create();

       return;
      }
    }

    // Check if 5 minutes have passed
   // if (elapsedTime > 1 * 60 * 1000) {
   //   // Save state
   //   var properties = PropertiesService.getScriptProperties();
   //   properties.setProperty('reportId', reportId);
   //   properties.setProperty('accessTokenValue', accessTokenValue);
   //   properties.setProperty('currentTokenIndex', t);
      // Create a trigger to resume after 5 minutes
   //   ScriptApp.newTrigger('resumeFetchReports')
   //     .timeBased()
   //     .after(5 * 60 * 1000)
   //     .create();

   //  break;
  //  }
  } while (data && data.state !== "OK");

  if (data && data.state === "OK") {
    downloadStatisticsReport(data.UUID, accessTokenValue);
  }
  // logMetricsSum(metricsSum);
}

function resumeFetchStatisticsReport() {
  // Получаем ID текущего триггера
  var currentTriggerId = ScriptApp.getScriptTriggers().filter(function(trigger) {
    return trigger.getHandlerFunction() === 'resumeFetchStatisticsReport';
  })[0].getUniqueId();

  // Удаляем текущий триггер
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getUniqueId() === currentTriggerId) {
      ScriptApp.deleteTrigger(triggers[i]);
      break;
    }
  }

  var properties = PropertiesService.getScriptProperties();
  var campaigns = JSON.parse(properties.getProperty('campaigns'));
  var accessTokenValue = properties.getProperty('accessTokenValue');
  var t = properties.getProperty('currentTokenIndex');
  var startTime = new Date().getTime(); // Обновляем начальное время

  fetchStatisticsReport(campaigns, accessTokenValue, startTime, t); // Передаем сохраненные кампании
}

function resumeFetchReports() {
  // Получаем ID текущего триггера
  var currentTriggerId = ScriptApp.getScriptTriggers().filter(function(trigger) {
    return trigger.getHandlerFunction() === 'resumeFetchReports';
  })[0].getUniqueId();

  // Удаляем текущий триггер
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getUniqueId() === currentTriggerId) {
      ScriptApp.deleteTrigger(triggers[i]);
      break;
    }
  }

  var properties = PropertiesService.getScriptProperties();
  var reportId = properties.getProperty('reportId');
  var accessTokenValue = properties.getProperty('accessTokenValue');
  var t = properties.getProperty('currentTokenIndex');
  var startTime = new Date().getTime(); // Обновляем начальное время

  fetchReports(reportId, accessTokenValue, startTime, t); // Передаем обновленное начальное время и индекс токена
}




////////////////////////////////////////////////////////////////

// структура ответа отличается для траф и продв
/////////////////////////////////////////////////////////////

function downloadStatisticsReport(reportId, accessTokenValue) {
  Logger.log('downloadStatisticsReport ');

  var getOptions = {
    'method' : 'GET',
    'headers': {
      'Authorization': "Bearer " + accessTokenValue,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      "muteHttpExceptions": true
    }
  };

  try {
    var response = UrlFetchApp.fetch('https://api-performance.ozon.ru:443/api/client/statistics/report?' + "UUID=" + reportId, getOptions);
    var data = JSON.parse(response.getContentText());
Logger.log('downloadStatisticsReport!!!!!!!!!!!!!!! '+JSON.stringify(data));
    //var metricsSum = {};

    for (var campaignId in data) {
      var campaign = data[campaignId];
      var reportRows = campaign.report.rows;
      for (var i = 0; i < reportRows.length; i++) {
        var row = reportRows[i];
        if (!metricsSum[row.sku]) {
          metricsSum[row.sku] = {
            views: 0,
            clicks: 0,
            moneySpent: 0,
            orders: 0,
            quantity: 0,
            ordersMoney: 0,
            models: 0,
            modelsMoney: 0,
            price: 0,
            cost: 0,
            bid: 0,
            bidValue: 0
          };
        }

        var orders = row.orders && !isNaN(Number(row.orders.replace(',', '.'))) ? Number(row.orders.replace(',', '.')) : 0;
        var quantity = row.quantity && !isNaN(Number(row.quantity.replace(',', '.'))) ? Number(row.quantity.replace(',', '.')) : 0;
        var views = row.views && !isNaN(Number(row.views.replace(',', '.'))) ? Number(row.views.replace(',', '.')) : 0;
        var clicks = row.clicks && !isNaN(Number(row.clicks.replace(',', '.'))) ? Number(row.clicks.replace(',', '.')) : 0;
        var moneySpent = row.moneySpent && !isNaN(Number(row.moneySpent.replace(',', '.'))) ? Number(row.moneySpent.replace(',', '.')) : 0;
        var ordersMoney = row.ordersMoney && !isNaN(Number(row.ordersMoney.replace(',', '.'))) ? Number(row.ordersMoney.replace(',', '.')) : 0;
        var models = row.models && !isNaN(Number(row.models.replace(',', '.'))) ? Number(row.models.replace(',', '.')) : 0;
        var modelsMoney = row.modelsMoney && !isNaN(Number(row.modelsMoney.replace(',', '.'))) ? Number(row.modelsMoney.replace(',', '.')) : 0;
        var price = row.price && !isNaN(Number(row.price.replace(',', '.'))) ? Number(row.price.replace(',', '.')) : 0;
        var cost = row.cost && !isNaN(Number(row.cost.replace(',', '.'))) ? Number(row.cost.replace(',', '.')) : 0;
        var bid = row.bid && !isNaN(Number(row.bid.replace(',', '.'))) ? Number(row.bid.replace(',', '.')) : 0;
        var bidValue = row.bidValue && !isNaN(Number(row.bidValue.replace(',', '.'))) ? Number(row.bidValue.replace(',', '.')) : 0;

        metricsSum[row.sku].views += views;
        metricsSum[row.sku].clicks += clicks;
        metricsSum[row.sku].moneySpent += moneySpent;
        metricsSum[row.sku].ordersMoney += ordersMoney;
        metricsSum[row.sku].orders += orders;
        metricsSum[row.sku].quantity += quantity;
        metricsSum[row.sku].models += models;
        metricsSum[row.sku].modelsMoney += modelsMoney;
        metricsSum[row.sku].price += price;
        metricsSum[row.sku].cost += cost;
        metricsSum[row.sku].bid += bid;
        metricsSum[row.sku].bidValue += bidValue;
      }
    }

    // Выводим логи после обработки всех компаний
  
  } catch (e) {
    Logger.log('Ошибка при загрузке отчета downloadStatisticsReport: ' + e.message);
  }

   logMetricsSum(metricsSum);
}





function logMetricsSum(metricsSum) {
  var totalMetricsPerSKU = {};
  var STOKArray = dataObjects['result.items.stocks.stocks.present']; // Добавлена строка

  // Используем sell60Array вместо sell30
  var sell60Array = sell60.map(Number);

  for (var sku in metricsSum) {
    if (!totalMetricsPerSKU[sku]) {
      totalMetricsPerSKU[sku] = {
        views: 0,
        clicks: 0,
        moneySpent: 0,
        orders: 0,
        quantity: 0,
        ordersMoney: 0,
        models: 0,
        modelsMoney: 0,
        price: 0,
        cost: 0,
        bid: 0,
        bidValue: 0
      };
    }

    for (var metric in metricsSum[sku]) {
      totalMetricsPerSKU[sku][metric] += metricsSum[sku][metric];
    }
  }

  for (var sku in totalMetricsPerSKU) {
    Logger.log("SKU: " + sku);
    Logger.log("metricsSum[sku]: " + JSON.stringify(totalMetricsPerSKU[sku]));
    Logger.log("Общее количество заказов orders: " + totalMetricsPerSKU[sku].orders);
    Logger.log("Общее количество заказов quantity: " + totalMetricsPerSKU[sku].quantity);
    Logger.log("Общая сумма потраченных денег: " + totalMetricsPerSKU[sku].moneySpent);

    var rowIndex = IDSKU.indexOf(Number(sku));
     Logger.log("rowIndex " + rowIndex);
    if (rowIndex !== -1) {
      var columnIndex = sheetHeaders.indexOf('totalMetricsPerSKU.moneySpent');
      var cell = sheetOZON.getRange(rowIndex + onerow + 1, columnIndex + 1);
      cell.setValue(totalMetricsPerSKU[sku].moneySpent);
 Logger.log("columnIndex " + columnIndex);
Logger.log("cell " + cell);
Logger.log("totalMetricsPerSKU[sku].moneySpent " + totalMetricsPerSKU[sku].moneySpent);

      var comment = "SKU: " + sku + ", траф: " + totalMetricsPerSKU[sku].orders + ", продв: " + totalMetricsPerSKU[sku].quantity;
   Logger.log("comment" + comment);   
      cell.setNote(comment);

      var sell60rowIndex = sell60Array[rowIndex];
      var STOKrowIndex = STOKArray[rowIndex];
      var moneySpentSTOK;

      if (sell60rowIndex != 0) {
        var value = totalMetricsPerSKU[sku].moneySpent / sell60rowIndex;
        moneySpentSTOK = totalMetricsPerSKU[sku].moneySpent / (sell60rowIndex + STOKrowIndex);
      } else {
        Logger.log("Ошибка: sell60 равно нулю для SKU " + sku);
        var value = totalMetricsPerSKU[sku].moneySpent / STOKrowIndex;
        moneySpentSTOK = value;
      }

      var columnIndex1unit = sheetHeaders.indexOf('moneySpent');
         Logger.log("value" + value);
      var cell1unit = sheetOZON.getRange(rowIndex + onerow + 1, columnIndex1unit + 1);
      cell1unit.setValue(value);

      var columnIndexSTOK = sheetHeaders.indexOf('moneySpentSTOK');
          Logger.log("columnIndexSTOK" + columnIndexSTOK);
      if (columnIndexSTOK === -1) {
        columnIndexSTOK = sheetHeaders.length;
        sheetHeaders.push('moneySpentSTOK');
      }
      var cellSTOK = sheetOZON.getRange(rowIndex + onerow + 1, columnIndexSTOK + 1);
      cellSTOK.setValue(moneySpentSTOK);
    }
  }
}
