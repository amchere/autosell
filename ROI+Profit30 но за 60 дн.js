function ROIfakt() {
    reFRESHdata();

    // Получение данных из таблиц
    var sebesN = dataObjects['sebes'].map(Number); 
    var percent_fboBH = dataObjects['result.items.commissions.sales_percent_fbo'].map(Number); 
    var acquiringBI = dataObjects['result.items.acquiring'].map(Number);
    var deliveryPLAN  = dataObjects['deliveryPLAN'].map(Number);
    var delivery = dataObjects['delivery'].map(Number);
    var percent_fboFAKT = dataObjects['sale_commissionFull'].map(Number);
    var drrT = dataObjects['moneySpent'].map(Number);
    var XRAN = dataObjects['StorageUNIT'].map(Number);
    var price = dataObjects['amountFull60'].map(Number);
    var stocksPresent = dataObjects['result.items.stocks.stocks.present'].map(Number);
    var startRow = 1 + onerow;

    // Получение параметров из настроек
    NALOG = sheetAUTOsellSetup.getRange("L4").getValue();
    OBNAL = sheetAUTOsellSetup.getRange("M4").getValue();
    FF = sheetAUTOsellSetup.getRange("N4").getValue();
    offer_id = dataObjects['offer_id'];

    // Определение индексов столбцов для записи результатов
    var indexOfROI30 = sheetHeaders.indexOf('ROI.30X') + 1;
    var indexOfProfit30 = sheetHeaders.indexOf('Profit30X') + 1;

    // Рассчитываем общую сумму продаж
    var totalSales = price.reduce((sum, value) => sum + value, 0);

    // Пропорционально распределяем затраты на фулфилмент с учётом продаж за месяц и остатков
    var FFProportional = price.map((sales, index) => {
        var stock = stocksPresent[index];
        if (totalSales > 0 && stock > 0) {
            return ((sales / totalSales) * FF) / stock;
        } else {
            return 0;
        }
    });

    // Основной цикл расчёта прибыли и ROI
    for (var i = 0; i < sebesN.length; i++) {
        // Проверка на нулевой сток
        if (stocksPresent[i] === 0) {
            continue; // Пропускаем запись, если сток равен 0
        }

        var commission = percent_fboFAKT[i] || percent_fboBH[i] || 0; // Комиссия (факт или план)
        var deliveryCost = delivery[i] || deliveryPLAN[i] || 0; // Доставка (факт или план)
        var priceItem = price[i] || 0; // Цена товара
        var acquiringCost = acquiringBI[i] || 0; // Эквайринг
        var adSpent = drrT[i] || 0; // Затраты на рекламу
        var storageCost = XRAN[i] || 0; // Затраты на хранение
        var sebes = sebesN[i] || 0; // Себестоимость
        var FFcost = FFProportional[i] || 0; // Затраты на фулфилмент

        // Расчёт прибыли
        var profit = (
            priceItem
            - priceItem * (commission / 100)     // Комиссия площадки
            - priceItem * (NALOG / 100)          // Налог
            - storageCost                        // Затраты на хранение
            - deliveryCost                       // Затраты на доставку
            - acquiringCost                      // Эквайринг
            - adSpent                            // Затраты на рекламу
        ) * (1 - OBNAL / 100)                   // Учёт обналичивания
        - sebes                                // Себестоимость
        - FFcost;                              // Фулфилмент

        // Расчёт ROI
        var ROI = (profit / sebes) * 100;

        // Логирование для товара с offer_id == "Vent100"
        if (offer_id[i] == "Москитная сетка на окна от комаров 1,4 мх0,8") {
            Logger.log("offer_id: " + offer_id[i]); 
            Logger.log("Price: " + priceItem); 
            Logger.log("deliveryCost: " + deliveryCost);
            Logger.log("storageCost: " + storageCost);
            Logger.log("acquiringCost: " + acquiringCost);
            Logger.log("adSpent: " + adSpent);
            Logger.log("priceItem * commission / 100: " + (priceItem * commission / 100));
            Logger.log("priceItem * NALOG / 100: " + (priceItem * NALOG / 100));
            Logger.log("FFcost: " + FFcost);
            Logger.log("Sebes: " + sebes); 
            Logger.log("Profit: " + profit);
            Logger.log("ROI: " + ROI); 
        }

        // Запись результатов в таблицу
        sheetOZON.getRange(startRow + i, indexOfProfit30).setValue(profit);
        sheetOZON.getRange(startRow + i, indexOfROI30).setValue(ROI);
    } 
}