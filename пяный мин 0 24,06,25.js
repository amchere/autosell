function MIN11111111() {
  reFRESHdata();

  // Получение данных из таблиц
  var sebesN = dataObjects['sebes'].map(Number); 
  var percent_fboBH = dataObjects['result.items.commissions.sales_percent_fbo'].map(Number); 
  var acquiringBI = dataObjects['result.items.acquiring'].map(Number);
  var ROIplanBX  = dataObjects['ROI.plan'].map(Number);
  var XRAN = dataObjects['StorageUNIT'].map(Number);
  var stocksPresent = dataObjects['result.items.stocks.stocks.present'].map(Number);

  // Данные о доставке
  var deliveryPLAN = dataObjects['deliveryPLAN'].map(value => isNaN(Number(value)) ? 0 : Number(value));
  var deliveryFakt = dataObjects['delivery'].map(value => isNaN(Number(value)) ? 0 : Number(value));

  // Параметры из настроек
  var NALOG = sheetAUTOsellSetup.getRange("L4").getValue();
  var OBNAL = sheetAUTOsellSetup.getRange("M4").getValue();
  var FF = sheetAUTOsellSetup.getRange("N4").getValue(); // Затраты на фулфилмент
  var MINMAAR = sheetAUTOsellSetup.getRange("P4").getValue();

  var ДРРПЛАНColumn = sheetHeadersSetup.indexOf("ДРР ПЛАН /") + 1;
  var ДРРПЛАН = sheetAUTOsellSetup.getRange(4, ДРРПЛАНColumn).getValue();
  var MIN0Column = sheetHeadersSetup.indexOf("МИН 0 цена не меньше") + 1;
  var MIN0Setup = sheetAUTOsellSetup.getRange(4, MIN0Column).getValue();

  // Данные о рекламе
  var DRR = dataObjects['ДРР'].map(value => isNaN(Number(value)) ? 0 : Number(value));
  var recommendedBids = dataObjects['recommendedBids'].map(value => isNaN(Number(value)) ? 0 : Number(value));

  // Получаем данные о продажах из комментариев к ячейкам
  var salesData = [];
  var column = sheetHeaders.indexOf('result.sell30') + 1;
  var range = sheetOZON.getRange(onerow + 1, column, sheetOZON.getLastRow() - onerow, 1);
  var comments = range.getNotes();
  for (var i = 0; i < comments.length; i++) {
    var comment = comments[i][0];
    if (typeof comment === 'string') {
      var lines = comment.split('\n');
      for (var line of lines) {
        if (line.startsWith('сумма: ')) {
          var amount = line.replace('сумма: ', '').trim();
          salesData.push(Number(amount));
        }
      }
    } else {
      salesData.push(0);
    }
  }

  // Общая сумма продаж
  var totalSales = salesData.reduce((sum, value) => sum + value, 0) || 1; // Защита от деления на 0

  // Пропорциональное распределение затрат на фулфилмент
  var FFProportional = salesData.map((sales, index) => {
    var stock = stocksPresent[index];
    if (totalSales > 0 && stock > 0) {
      return ((sales / totalSales) * FF) / stock;
    } else {
      return 0;
    }
  });

  // Инициализация массивов для хранения результатов
  var Price0Array = [];
  var Price0FAKTArray = []; // Массив для хранения исходного price0 до проверки условия
  var PriceArray = [];
  var profitArray = [];

  // Основной цикл расчёта цен и прибыли
  for (var i = 0; i < sebesN.length; i++) {
    // Проверка корректности данных
    if (
      isNaN(sebesN[i]) ||
      isNaN(percent_fboBH[i]) ||
      isNaN(acquiringBI[i]) ||
      isNaN(ROIplanBX[i]) ||
      isNaN(XRAN[i]) ||
      isNaN(stocksPresent[i]) ||
      stocksPresent[i] <= 0
    ) {
      Price0Array.push([0]);
      Price0FAKTArray.push([0]);
      PriceArray.push([0]);
      profitArray.push([0]);
      continue;
    }

    var price = 0;
    var ROI = 0;
    var profit = 0;

    // Определение adPercent
    var adPercent;
    if (ДРРПЛАН != 0) {
      adPercent = ДРРПЛАН;
    } else {
      adPercent = Math.max(DRR[i], recommendedBids[i]) || 0;
    }

    // Защита от бесконечных циклов
    var iterationCount = 0;
    const MAX_ITERATIONS = 100000;

    // Расчёт цены для достижения планового ROI
    while (ROI <= ROIplanBX[i] && iterationCount < MAX_ITERATIONS) {
      var deliveryCost = deliveryFakt[i] || deliveryPLAN[i] || 0;

      profit = (
        price
        - price * (percent_fboBH[i] / 100)
        - price * (adPercent / 100)
      );

      profit -= (
        XRAN[i]
        + deliveryCost
        + acquiringBI[i]
        + price * (NALOG / 100)
        + FFProportional[i]
      );

      profit = profit * (1 - OBNAL / 100) - sebesN[i];

      ROI = (profit / sebesN[i]) * 100;

      if (ROI <= ROIplanBX[i]) {
        price++;
      }
      iterationCount++;
    }

    // Проверка на минимальную прибыль
    iterationCount = 0;
    while (profit < MINMAAR && iterationCount < MAX_ITERATIONS) {
      var deliveryCost = deliveryFakt[i] || deliveryPLAN[i] || 0;

      profit = (
        price
        - price * (percent_fboBH[i] / 100)
        - price * (adPercent / 100)
      );

      profit -= (
        XRAN[i]
        + deliveryCost
        + acquiringBI[i]
        + price * (NALOG / 100)
        + FFProportional[i]
      );

      profit = profit * (1 - OBNAL / 100) - sebesN[i];

      ROI = (profit / sebesN[i]) * 100;

      if (profit < MINMAAR) {
        price++;
      }
      iterationCount++;
    }

    PriceArray.push([Math.ceil(price)]); 
    profitArray.push([Math.ceil(profit)]); 

    // Расчёт цены, при которой ROI = 0%
    var price0 = 0;
    ROI = 0;
    iterationCount = 0;

    while (ROI <= 0 && iterationCount < MAX_ITERATIONS) {
      var deliveryCost = deliveryFakt[i] || deliveryPLAN[i] || 0;

      var profit0 = (
        price0
        - price0 * (percent_fboBH[i] / 100)
        - price0 * (adPercent / 100)
      );

      profit0 -= (
        XRAN[i]
        + deliveryCost
        + acquiringBI[i]
        + price0 * (NALOG / 100)
        + FFProportional[i]
      );

      profit0 = profit0 * (1 - OBNAL / 100) - sebesN[i];

      ROI = (profit0 / sebesN[i]) * 100;

      if (ROI <= 0) {
        price0++;
      }
      iterationCount++;
    }

    // Сохраняем значение price0 до проверки условия
    Price0FAKTArray.push([Math.ceil(price0)]);

    // Применяем ограничение на минимальную цену
    if (price0 < MIN0Setup) {
      price0 = MIN0Setup;
    }

    Price0Array.push([Math.ceil(price0)]);
  }

  // Проверка существования столбцов
  var min0FaktIndex = sheetHeaders.indexOf('min0FAKT');
  if (min0FaktIndex === -1) {
    throw new Error("Столбец min0FAKT не найден в заголовках");
  }
  
  var minXIndex = sheetHeaders.indexOf('minX');
  if (minXIndex === -1) {
    throw new Error("Столбец minX не найден в заголовках");
  }

  // Определение позиций для записи результатов в таблицу
  var startRow = 1 + onerow;
  var Price0Column = sheetHeaders.indexOf('min0') + 1;
  var Price0FAKTColumn = min0FaktIndex + 1;
  var PriceColumn = minXIndex + 1;
  var profitColumn = sheetHeaders.indexOf('ProfitX') + 1;

  // Записываем результаты в соответствующие столбцы таблицы
  if (Price0Array.length > 0) {
    sheetOZON.getRange(startRow, Price0Column, Price0Array.length, 1).setValues(Price0Array);
  }
  
  if (Price0FAKTArray.length > 0) {
    sheetOZON.getRange(startRow, Price0FAKTColumn, Price0FAKTArray.length, 1).setValues(Price0FAKTArray);
  }
  
  if (PriceArray.length > 0) {
    sheetOZON.getRange(startRow, PriceColumn, PriceArray.length, 1).setValues(PriceArray);
  }
  
  if (profitArray.length > 0) {
    sheetOZON.getRange(startRow, profitColumn, profitArray.length, 1).setValues(profitArray);
  }

  // Запись затрат на фулфилмент
  var FFColumn = sheetHeaders.indexOf('FF') + 1;
  var FF1Column = sheetHeaders.indexOf('FF1') + 1;
  var FFArray = FFProportional.map(value => [value]);
  var FF1Array = salesData.map((sales, index) => {
    var stock = stocksPresent[index];
    if (totalSales > 0 && stock > 0) {
      return [(sales / totalSales) * FF];
    } else {
      return [0];
    }
  });

  // Корректировка суммарных значений в FF1
  var totalFF1 = FF1Array.reduce((sum, value) => sum + value[0], 0);
  if (totalFF1 > 0) {
    var correctionFactor = FF / totalFF1;
    FF1Array = FF1Array.map(value => [value[0] * correctionFactor]);
  }

  if (FFArray.length > 0) {
    sheetOZON.getRange(startRow, FFColumn, FFArray.length, 1).setValues(FFArray);
  }
  
  if (FF1Array.length > 0) {
    sheetOZON.getRange(startRow, FF1Column, FF1Array.length, 1).setValues(FF1Array);
  }

  // Вызов функции для расчёта фактического ROI
  ROIfakt();
}