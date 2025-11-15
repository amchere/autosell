function MIN() {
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

  // Логирование ДРРПЛАН
  Logger.log("ДРРПЛАН: " + ДРРПЛАН + " (тип: " + typeof ДРРПЛАН + ")");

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
  var totalSales = salesData.reduce((sum, value) => sum + value, 0);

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

    
    // Пропускаем товары с нулевым стоком
   // if (stocksPresent[i] === 0) {
   //   Price0Array.push([0]);
   //   Price0FAKTArray.push([0]);
   //   PriceArray.push([0]);
   //   profitArray.push([0]);
   //   continue;
   // }

    var price = 0;
    var ROI = 0;
    var profit = 0;

    // Определение adPercent
    var adPercent;
    if (ДРРПЛАН != 0) {
      adPercent = ДРРПЛАН; // Используем ДРРПЛАН, если условие выполняется
    } else {
      adPercent = Math.max(DRR[i], recommendedBids[i]) || 0; // Иначе используем максимальное значение
    }

    // Расчёт цены для достижения планового ROI
    while (ROI <= ROIplanBX[i]) {
      var deliveryCost = deliveryFakt[i] || deliveryPLAN[i] || 0; // Используем фактическую доставку, если она есть, иначе плановую

      profit = (
        price
        - price * (percent_fboBH[i] / 100)     // Комиссия площадки
        - price * (adPercent / 100)            // Расходы на рекламу
      );

      // Вычитаем остальные расходы
      profit -= (
        XRAN[i]
        + deliveryCost                         // Стоимость доставки
        + acquiringBI[i]
        + price * (NALOG / 100)
        + FFProportional[i]
      );

      // Учёт обналичивания и себестоимости
      profit = profit * (1 - OBNAL / 100) - sebesN[i];

      ROI = (profit / sebesN[i]) * 100;

      if (ROI <= ROIplanBX[i]) {
        price++;
      }
    }

    // Проверка на минимальную прибыль
    while (profit < MINMAAR) {
      var deliveryCost = deliveryFakt[i] || deliveryPLAN[i] || 0; // Используем фактическую доставку, если она есть, иначе плановую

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
    }

    PriceArray.push([Math.ceil(price)]); 
    profitArray.push([Math.ceil(profit)]); 

    // Расчёт цены, при которой ROI = 0%
    var price0 = 0;
    ROI = 0;

    while (ROI <= 0) {
      var deliveryCost = deliveryFakt[i] || deliveryPLAN[i] || 0; // Используем фактическую доставку, если она есть, иначе плановую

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
    }

    // Сохраняем значение price0 до проверки условия
    Price0FAKTArray.push([Math.ceil(price0)]);

    // Применяем ограничение на минимальную цену
    if (price0 < MIN0Setup) {
      price0 = MIN0Setup;
    }

    Price0Array.push([Math.ceil(price0)]);

    // Логирование для ручной проверки после расчёта мин0 (только для первого товара)
    if (i === 0) {
      Logger.log("=== Ручная проверка для первого товара ===");
      Logger.log("Себестоимость: " + sebesN[i]);
      Logger.log("Мин 0: " + price0);
      Logger.log("ДРР: " + (price0 * (adPercent / 100)));
      Logger.log("Остаток после ДРР: " + (price0 - price0 * (adPercent / 100)));
      Logger.log("Комиссия: " + (price0 * (percent_fboBH[i] / 100)));
      Logger.log("Остаток после комиссии: " + (price0 - price0 * (percent_fboBH[i] / 100)));
      Logger.log("Экваринг: " + acquiringBI[i]);
      Logger.log("Остаток после эквайринга: " + (price0 - price0 * (percent_fboBH[i] / 100) - acquiringBI[i]));
      Logger.log("Логистика: " + deliveryCost);
      Logger.log("Остаток после логистики: " + (price0 - price0 * (percent_fboBH[i] / 100) - acquiringBI[i] - deliveryCost));
      Logger.log("Налог 3%: " + (price0 * (NALOG / 100)));
      Logger.log("Остаток после налога: " + (price0 - price0 * (percent_fboBH[i] / 100) - acquiringBI[i] - deliveryCost - price0 * (NALOG / 100)));

      // Расчёт обнала 7% от остатка после налога
      var остатокПослеНалога = price0 - price0 * (percent_fboBH[i] / 100) - acquiringBI[i] - deliveryCost - price0 * (NALOG / 100);
      var обнал7 = остатокПослеНалога * (OBNAL / 100); // Обнал 7%
      var остатокПослеОбнала = остатокПослеНалога - обнал7; // Остаток после обнала

      Logger.log("Обнал 7%: " + обнал7);
      Logger.log("Остаток после обнала: " + остатокПослеОбнала);
      Logger.log("ФФ: " + FFProportional[i]);
      Logger.log("Итого МИН0: " + (остатокПослеОбнала - FFProportional[i])); // Вычитаем ФФ
    }
  }

  // Определение позиций для записи результатов в таблицу
  var startRow = 1 + onerow;
  var Price0Column = sheetHeaders.indexOf('min0') + 1;
  var Price0FAKTColumn = sheetHeaders.indexOf('min0FAKT') + 1; // Столбец для исходного price0
  var PriceColumn = sheetHeaders.indexOf('minX') + 1;
  var profitColumn = sheetHeaders.indexOf('ProfitX') + 1;

  // Записываем результаты в соответствующие столбцы таблицы
  sheetOZON.getRange(startRow, Price0Column, Price0Array.length).setValues(Price0Array);
  sheetOZON.getRange(startRow, Price0FAKTColumn, Price0FAKTArray.length).setValues(Price0FAKTArray);
  sheetOZON.getRange(startRow, PriceColumn, PriceArray.length).setValues(PriceArray);
  sheetOZON.getRange(startRow, profitColumn, profitArray.length).setValues(profitArray);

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
  var correctionFactor = FF / totalFF1;
  FF1Array = FF1Array.map(value => [value[0] * correctionFactor]);

  sheetOZON.getRange(startRow, FFColumn, FFArray.length).setValues(FFArray);
  sheetOZON.getRange(startRow, FF1Column, FF1Array.length).setValues(FF1Array);

  // Проверка итоговой суммы FF1 после корректировки
  totalFF1 = FF1Array.reduce((sum, value) => sum + value[0], 0);

  // Вызов функции для расчёта фактического ROI
  ROIfakt();
}