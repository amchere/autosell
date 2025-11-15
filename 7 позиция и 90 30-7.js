function HISTORY1() {
  reFRESHdata()
  var allData = {}; // Общий объект для хранения всех данных

  // Определение максимального количества дней
  var maxDays = Math.max(...sheetHeaders.filter(header => header.startsWith("result.sell")).map(header => parseInt(header.slice(11))));

  for (var A = 0; A < lastRowApikey-2; A++) {
    var today = new Date().toISOString().slice(0, 10);
    var headers = {
      "Client-Id": Clientid[A][0],
      "Api-Key": Apikey[A][0],
      "Content-Type": "application/json"
    };
    
    var offset = 0;
    var limit = 1000;

    var currentDate = new Date(Date.now() - maxDays * 86400000).toISOString().slice(0, 10);
    console.log('A:'+A+ " maxDays "+maxDays+" currentDate "+currentDate);
      console.log('currentDate:', currentDate);
      console.log('today:', today);
    while (true) {
      var requestData = {
        "date_from": currentDate,
        "date_to": today,
        "metrics": [
          "revenue",
          "ordered_units",
          "hits_tocart",
          "session_view_pdp",
          "session_view",
          "returns",
          "cancellations",
          "position_category"
        ],
        "dimension": ["sku", "day"],
        "filters": [],
        "sort": [],
        "limit": limit,
        "offset": offset
      };
  
      var options = {
        method: 'POST',
        headers: headers,
        payload: JSON.stringify(requestData),
        muteHttpExceptions: true
      };
      
      var url = "https://api-seller.ozon.ru/v1/analytics/data";
      var response = callOZON(url, options);
      var responseJson = response;

     console.log('responseJson:', JSON.stringify(responseJson));
      if (responseJson.result.data.length == 0) {
        break;
      }
      
      for (var j = 0; j < responseJson.result.data.length; j++) {
        var item = responseJson.result.data[j];
        var metricsObj = {};
        for (var k = 0; k < requestData.metrics.length; k++) {
          metricsObj[requestData.metrics[k]] = item.metrics[k];
        }
        if (!allData[item.dimensions[1].id]) {
          allData[item.dimensions[1].id] = {};
        }
        allData[item.dimensions[1].id][item.dimensions[0].id] = metricsObj;
      }
      offset += limit;
      console.log('загружено продаж, шт:', offset);
        SpreadsheetApp.getActiveSpreadsheet().toast('загружено продаж, шт'+offset, 'Status', 1);
    }
  }
  //console.log('allDataшт: ', allData);
  console.log(JSON.stringify(allData, null, 2));; // Возвращаем общий объект данных
 //logUniqueKeys(allData)
  ///processDataAndPrint(allData)

  
  //findBestPriceRange(allData)
  HISTORYToSheet(allData)




outputSalesDataToTest1(allData)
  BESTPrice60(allData)
}


function HISTORYToSheet(allData) {
  console.log("allData: " + allData);

  var metricNames = {
    "revenue": "сумма",
    "ordered_units": "заказано",
    "hits_tocart": "в корзину",
    "session_view_pdp": "на карту",
    "session_view": "просмотров",
    "returns": "возвраты",
    "cancellations": "отмены",
    "position_category": "позиция"
  };

  var periods = [];
  for (var i = 0; i < sheetHeaders.length; i++) {
    var header = sheetHeaders[i];
    if (header.startsWith("result.sell")) { 
      var days = parseInt(header.slice(11));
      periods.push(days);
    }
  }

  periods.sort(function(a, b){return a-b}); // Сортируем периоды по возрастанию

  console.log("Периоды: " + periods.join(", "));

  for (var p = 0; p < periods.length; p++) {
    var days = periods[p];
    var columnIndex = sheetHeaders.indexOf("result.sell" + days) + 1;

    // Находим самую новую дату в allData
    var newestDate = new Date(Math.max.apply(null, Object.keys(allData).map(function(date) {
      return new Date(date);
    })));

    // Создаем массив дат для этого периода
    var periodDates = [];
    for (var d = 0; d <= days; d++) {
      var date = new Date(newestDate);
      date.setDate(date.getDate() - d + 1);
      date.setHours(0, 0, 0, 0); // Устанавливаем время на 00:00:00
      periodDates.push(date.getTime()); // Добавляем время в миллисекундах в массив
    }

    var periodData = {};

    for (var date in allData) {
      var dateObj = new Date(date);
      dateObj.setHours(0, 0, 0, 0); // Устанавливаем время на 00:00:00
      if (periodDates.includes(dateObj.getTime())) { // Если дата попадает в массив periodDates
        for (var i = 0; i < IDSKU.length; i++) {
          var sku = IDSKU[i];
          if (!periodData[sku]) {
            periodData[sku] = {};
          }
          if (!allData[date][sku]) { // Если в этот день для этого SKU нет данных
           allData[date][sku] = {"ordered_units": 0}
          } else {
            for (var metric in allData[date][sku]) {
              if (metric != "position_category") {
                if (periodData[sku][metric]) {
                  periodData[sku][metric] += allData[date][sku][metric];
                } else {
                  periodData[sku][metric] = allData[date][sku][metric];
                }
              } else { // Если это метрика position_category
                periodData[sku][metric] = allData[date][sku][metric];
              }
            }
          }
        }
      }
    }

    var values = [];
    var orderedUnitsValues = [];
    var PriceXValues = []; // Создаем массив для хранения значений PriceX
var positionCategoryValues = []; // Создаем массив для хранения значений position_category
    for (var i = 0; i < IDSKU.length; i++) {
      var sku = IDSKU[i];
      var metrics = periodData[sku];

      if (metrics) {
        var commentText = "";
        for (var metric in metrics) {
          var metricName = metricNames[metric] || metric;
          commentText += metricName + ": " + metrics[metric] + "\n";
        }

        if (metrics["session_view_pdp"] && metrics["session_view"]) {
          var CTR = (metrics["session_view_pdp"] / metrics["session_view"]).toFixed(2);
          commentText += "CTR: " + CTR + "\n";
        }

    if (days == 1) { // Если период равен 1 дню
      positionCategoryValues.push([metrics["position_category"]]); // Добавляем position_category в массив positionCategoryValues
    }



        if (metrics["hits_tocart"] && metrics["session_view_pdp"]) {
          var CR = (metrics["hits_tocart"] / metrics["session_view_pdp"]).toFixed(2);
          commentText += "CR: " + CR + "\n"+"sku: "+sku+ "\n";
        }

        var PriceX = 0; // Инициализируем PriceX как 0

        if (metrics["ordered_units"]>0 && metrics["revenue"]>0) {
            PriceX = (metrics["revenue"] / metrics["ordered_units"]).toFixed(0);
            commentText += "Средняя цена: " + PriceX + "\n";
        }

        if (days == 60) { // Если период равен 30 дням 08,03 поправил на 60 тк дрр считает тоже на 60 а ROI30XColumn не поправил чтобы не портить код
            PriceXValues.push([PriceX]); // Добавляем PriceX в массив PriceXValues
        }

        values.push([commentText]);
        orderedUnitsValues.push([metrics["ordered_units"]]);
      }
    }

    var range = sheetOZON.getRange(onerow + 1, columnIndex, values.length, 1);
    range.setNotes(values);
    range.setValues(orderedUnitsValues);

    if (days == 60) { // Если период равен 30 дням// Если период равен 30 дням 08,03 поправил на 60 тк дрр считает тоже на 60 а ROI30XColumn не поправил чтобы не портить код
      var ROI30XColumn = sheetHeaders.indexOf("amountFull60") + 1; // Находим индекс столбца "ROI.30X"
      sheetOZON.getRange(onerow + 1, ROI30XColumn, PriceXValues.length, 1).setValues(PriceXValues); // Записываем значения PriceX в столбец "ROI.30X"
    }
    if (days == 1) { // Если период равен 1 дню
      var positionCategoryColumn = sheetHeaders.indexOf("позиция") + 1; // Находим индекс столбца "позиция"
      sheetOZON.getRange(onerow + 1, positionCategoryColumn, positionCategoryValues.length, 1).setValues(positionCategoryValues); // Записываем значения position_category в столбец "позиция"
    }
  }
}



function outputSalesDataToTest1(allData) {
  var sku = '1582613031'; // SKU, для которого нужно вывести данные
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('ТЕСТ1'); // Лист "ТЕСТ1"

  var dates = [];
  var sales = [];

  // Проходим по всем датам
  for (var date in allData) {
    // Проверяем, есть ли данные для данного SKU в эту дату
    if (allData[date][sku]) {
      dates.push(date); // Добавляем дату
      sales.push(allData[date][sku]['ordered_units']); // Добавляем количество продаж
    }
  }

  // Создаем массив пар [дата, продажи]
  var dateSalesPairs = dates.map(function(date, index) {
    return [new Date(date), sales[index]];
  });

  // Сортируем пары по дате от более новой к более старой
  dateSalesPairs.sort(function(a, b) {
    return b[0] - a[0];
  });

  // Разделяем отсортированные пары обратно на даты и продажи
  var sortedDates = dateSalesPairs.map(function(pair) {
    return pair[0];
  });
  var sortedSales = dateSalesPairs.map(function(pair) {
    return pair[1];
  });

  // Записываем отсортированные даты и данные о продажах на лист "ТЕСТ1"
  sheet.getRange(1, 1, 1, sortedDates.length).setValues([sortedDates]);
  sheet.getRange(2, 1, 1, sortedSales.length).setValues([sortedSales]);

  // Периоды для суммирования продаж
  var periods = [1, 2, 3, 7, 14, 30, 60, 90, 120];

  // Суммируем продажи за каждый период и записываем результаты в столбец A, начиная с 4 строки
  for (var i = 0; i < periods.length; i++) {
    var period = periods[i];
    var sum = 0;
    for (var j = 0; j < period; j++) {
      if (j < sortedSales.length) {
        sum += sortedSales[j];
      }
    }
    sheet.getRange(4 + i, 1).setValue(sum);
    sheet.getRange(4 + i, 2).setValue(period); // Записываем период в столбец B
  }
}
