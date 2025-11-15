function getOzonFinanceTransactions() {
  try {
    // Настройки запроса
    var url = "https://api-seller.ozon.ru/v3/finance/transaction/list";
    
    // Период - предыдущий месяц
    var currentDate = new Date();
    var previousMonthDate = new Date(currentDate);
    previousMonthDate.setMonth(previousMonthDate.getMonth() - 1);
    
    var fromDate = new Date(previousMonthDate.getFullYear(), previousMonthDate.getMonth(), 1);
    var toDate = new Date(previousMonthDate.getFullYear(), previousMonthDate.getMonth() + 1, 0);
    
    // Форматируем даты
    var fromISO = fromDate.toISOString();
    var toISO = toDate.toISOString();
    
    // Данные для запроса
    var requestData = {
      "filter": {
        "date": {
          "from": fromISO,
          "to": toISO
        },
        "operation_type": [],
        "posting_number": "",
        "transaction_type": "all"
      },
      "page": 1,
      "page_size": 1000
    };
    
    // Определяем индекс аккаунта
    var A = 0;
    var headers = {
      "Client-Id": Clientid[A][0],
      "Api-Key": Apikey[A][0],
      "Content-Type": "application/json"
    };
    
    console.log("Запрос транзакций за: " + getMonthName(previousMonthDate.getMonth() + 1) + " " + previousMonthDate.getFullYear());
    console.log("Период: " + fromISO + " - " + toISO);
    
    var allOperations = [];
    var page = 1;
    var totalPages = 1;
    
    // Пагинация по страницам
    do {
      requestData.page = page;
      console.log("Загрузка страницы " + page + "...");
      
      var options = {
        "method": "POST",
        "headers": headers,
        "payload": JSON.stringify(requestData),
        "muteHttpExceptions": true
      };
      
      var response = UrlFetchApp.fetch(url, options);
      var responseCode = response.getResponseCode();
      var responseText = response.getContentText();
      
      if (responseCode !== 200) {
        console.log("Ошибка API: " + responseText);
        break;
      }
      
      var data = JSON.parse(responseText);
      
      if (data.result && data.result.operations) {
        allOperations = allOperations.concat(data.result.operations);
        totalPages = data.result.page_count || 1;
        
        console.log("Загружено операций: " + allOperations.length + " из " + (data.result.row_count || 0));
      }
      
      page++;
      Utilities.sleep(200);
      
    } while (page <= totalPages);
    
    console.log("Всего загружено операций: " + allOperations.length);
    
    // Группируем по SKU
    var skuData = {};
    var totalStats = {
      totalAmount: 0,
      income: 0,
      expense: 0,
      operationsCount: 0,
      uniqueSKU: new Set(),
      totalQuantity: 0,
      // 5 основных метрик
      acquiring: 0,
      stars: 0,
      delivery: 0,
      lastMile: 0,
      returnLogistics: 0,
      // Новая метрика - итоговая логистика
      totalLogistics: 0
    };
    
    // Анализируем операции
    allOperations.forEach(function(operation) {
      totalStats.operationsCount++;
      totalStats.totalAmount += operation.amount || 0;
      
      if (operation.amount > 0) {
        totalStats.income += operation.amount;
      } else {
        totalStats.expense += Math.abs(operation.amount);
      }
      
      // Анализируем items для поиска SKU
      if (operation.items && operation.items.length > 0) {
        operation.items.forEach(function(item) {
          var sku = item.sku || "unknown";
          
          if (sku !== "unknown") {
            totalStats.uniqueSKU.add(sku);
            
            if (!skuData[sku]) {
              skuData[sku] = {
                name: item.name || "Неизвестный товар",
                operations: [],
                totalAmount: 0,
                income: 0,
                expense: 0,
                totalQuantity: 0,
                // 5 основных метрик
                acquiring: { amount: 0, operations: 0 },
                stars: { amount: 0, operations: 0 },
                delivery: { amount: 0, operations: 0 },
                lastMile: { amount: 0, operations: 0 },
                returnLogistics: { amount: 0, operations: 0 },
                // Новая метрика - итоговая логистика
                totalLogistics: { amount: 0, operations: 0 }
              };
            }
            
            // Добавляем операцию
            skuData[sku].operations.push(operation);
            skuData[sku].totalAmount += operation.amount || 0;
            skuData[sku].totalQuantity += 1; // Каждая операция = 1 товар
            
            if (operation.amount > 0) {
              skuData[sku].income += operation.amount;
            } else {
              skuData[sku].expense += Math.abs(operation.amount);
            }
            
            // ✅ АНАЛИЗИРУЕМ 5 ОСНОВНЫХ МЕТРИК
            
            // 1. Оплата эквайринга
            if (operation.operation_type_name === "Оплата эквайринга") {
              skuData[sku].acquiring.amount += Math.abs(operation.amount || 0);
              skuData[sku].acquiring.operations += 1;
              totalStats.acquiring += Math.abs(operation.amount || 0);
            }
            
            // 2. Звёздные товары
            if (operation.operation_type_name === "Звёздные товары") {
              skuData[sku].stars.amount += Math.abs(operation.amount || 0);
              skuData[sku].stars.operations += 1;
              totalStats.stars += Math.abs(operation.amount || 0);
            }
            
            // 3. Доставка покупателю + MarketplaceServiceItemDirectFlowLogistic
            if (operation.operation_type_name === "Доставка покупателю") {
              // Ищем услугу логистики в services
              var deliveryService = operation.services.find(function(service) {
                return service.name === "MarketplaceServiceItemDirectFlowLogistic";
              });
              
              if (deliveryService) {
                skuData[sku].delivery.amount += Math.abs(deliveryService.price || 0);
                skuData[sku].delivery.operations += 1;
                totalStats.delivery += Math.abs(deliveryService.price || 0);
              }
            }
            
            // 4. Курьерская доставка (последняя миля)
            if (operation.operation_type_name === "Доставка покупателю") {
              // Ищем услугу последней мили в services
              var lastMileService = operation.services.find(function(service) {
                return service.name === "MarketplaceServiceItemRedistributionLastMileCourier";
              });
              
              if (lastMileService) {
                skuData[sku].lastMile.amount += Math.abs(lastMileService.price || 0);
                skuData[sku].lastMile.operations += 1;
                totalStats.lastMile += Math.abs(lastMileService.price || 0);
              }
            }
            
            // 5. Доставка и обработка возврата, отмены, невыкупа
            if (operation.operation_type_name === "Доставка и обработка возврата, отмены, невыкупа") {
              skuData[sku].returnLogistics.amount += Math.abs(operation.amount || 0);
              skuData[sku].returnLogistics.operations += 1;
              totalStats.returnLogistics += Math.abs(operation.amount || 0);
            }
            
            // ✅ НОВАЯ МЕТРИКА 6: ИТОГО ЛОГИСТИКА 1 ШТ
            // Суммируем все логистические расходы
            var logisticsAmount = skuData[sku].stars.amount + 
                                 skuData[sku].delivery.amount + 
                                 skuData[sku].lastMile.amount + 
                                 skuData[sku].returnLogistics.amount;
            
            // Суммируем количество операций логистики (без дублирования)
            var logisticsOperations = new Set();
            if (skuData[sku].stars.operations > 0) logisticsOperations.add('stars');
            if (skuData[sku].delivery.operations > 0) logisticsOperations.add('delivery');
            if (skuData[sku].lastMile.operations > 0) logisticsOperations.add('lastMile');
            if (skuData[sku].returnLogistics.operations > 0) logisticsOperations.add('returnLogistics');
            
            skuData[sku].totalLogistics.amount = logisticsAmount;
            skuData[sku].totalLogistics.operations = logisticsOperations.size;
          }
        });
      }
    });
    
    // Выводим результаты
    console.log("\n" + "=".repeat(80));
    console.log("📊 ОТЧЕТ ПО ТРАНЗАКЦИЯМ (6 ОСНОВНЫХ МЕТРИК)");
    console.log("=".repeat(80));
    
    console.log("Период: " + fromDate.toLocaleDateString() + " - " + toDate.toLocaleDateString());
    console.log("Всего операций: " + totalStats.operationsCount);
    console.log("Уникальных SKU: " + totalStats.uniqueSKU.size);
    console.log("Общая сумма: " + totalStats.totalAmount.toFixed(2) + " руб.");
    console.log("Доходы: " + totalStats.income.toFixed(2) + " руб.");
    console.log("Расходы: " + totalStats.expense.toFixed(2) + " руб.");
    console.log("Баланс: " + (totalStats.income - totalStats.expense).toFixed(2) + " руб.");
    
    // Сводка по 6 метрикам
    console.log("\n📈 СВОДКА ПО 6 ОСНОВНЫМ МЕТРИКАМ:");
    console.log("1. Оплата эквайринга: " + totalStats.acquiring.toFixed(2) + " руб.");
    console.log("2. Звёздные товары: " + totalStats.stars.toFixed(2) + " руб.");
    console.log("3. Доставка (логистика): " + totalStats.delivery.toFixed(2) + " руб.");
    console.log("4. Курьер (последняя миля): " + totalStats.lastMile.toFixed(2) + " руб.");
    console.log("5. Обратная логистика (возвраты): " + totalStats.returnLogistics.toFixed(2) + " руб.");
    console.log("6. ИТОГО ЛОГИСТИКА: " + (totalStats.stars + totalStats.delivery + totalStats.lastMile + totalStats.returnLogistics).toFixed(2) + " руб.");
    
    // Статистика по SKU
    console.log("\n" + "=".repeat(80));
    console.log("🏷️ СТАТИСТИКА ПО ВСЕМ " + totalStats.uniqueSKU.size + " SKU");
    console.log("=".repeat(80));
    
    var sortedSKU = Object.keys(skuData).sort(function(a, b) {
      return skuData[b].totalAmount - skuData[a].totalAmount;
    });
    
    console.log("Всего SKU в отчете: " + sortedSKU.length);
    
    // Подготавливаем данные для записи в таблицу
    var sheetData = [];
    
    // Показываем все SKU
    sortedSKU.forEach(function(sku, index) {
      var data = skuData[sku];
      var balance = data.income - data.expense;
      var position = index + 1;
      
      console.log("\n📦 " + position + ". " + data.name);
      console.log("   SKU: " + sku);
      console.log("   Операций: " + data.operations.length);
      console.log("   Общее количество: " + data.totalQuantity + " шт.");
      console.log("   Общая сумма: " + data.totalAmount.toFixed(2) + " руб.");
      console.log("   Доходы: " + data.income.toFixed(2) + " руб.");
      console.log("   Расходы: " + data.expense.toFixed(2) + " руб.");
      console.log("   Баланс: " + balance.toFixed(2) + " руб.");
      
      // 💡 СРЕДНИЕ ЗНАЧЕНИЯ НА 1 ОПЕРАЦИЮ
      console.log("   🎯 СРЕДНИЕ ЗНАЧЕНИЯ НА 1 ОПЕРАЦИЮ:");
      
      // Проверяем, чтобы не делить на ноль
      var avgAcquiringPerOp = data.acquiring.operations > 0 ? (data.acquiring.amount / data.acquiring.operations) : 0;
      var avgStarsPerOp = data.stars.operations > 0 ? (data.stars.amount / data.stars.operations) : 0;
      var avgDeliveryPerOp = data.delivery.operations > 0 ? (data.delivery.amount / data.delivery.operations) : 0;
      var avgLastMilePerOp = data.lastMile.operations > 0 ? (data.lastMile.amount / data.lastMile.operations) : 0;
      var avgReturnLogisticsPerOp = data.returnLogistics.operations > 0 ? (data.returnLogistics.amount / data.returnLogistics.operations) : 0;
      
      // ✅ НОВАЯ МЕТРИКА 6: ИТОГО ЛОГИСТИКА 1 ШТ
      var totalLogisticsAmount = data.stars.amount + data.delivery.amount + data.lastMile.amount + data.returnLogistics.amount;
      var totalLogisticsOperations = Math.max(data.delivery.operations, data.returnLogistics.operations) || 1;
      var avgTotalLogisticsPerOp = totalLogisticsOperations > 0 ? (totalLogisticsAmount / totalLogisticsOperations) : 0;
      
      console.log("      1. Оплата эквайринга: " + avgAcquiringPerOp.toFixed(2) + " руб./опер. (" + data.acquiring.operations + " опер.)");
      console.log("      2. Звёздные товары: " + avgStarsPerOp.toFixed(2) + " руб./опер. (" + data.stars.operations + " опер.)");
      console.log("      3. Доставка (логистика): " + avgDeliveryPerOp.toFixed(2) + " руб./опер. (" + data.delivery.operations + " опер.)");
      console.log("      4. Курьер (последняя миля): " + avgLastMilePerOp.toFixed(2) + " руб./опер. (" + data.lastMile.operations + " опер.)");
      console.log("      5. Обратная логистика (возвраты): " + avgReturnLogisticsPerOp.toFixed(2) + " руб./опер. (" + data.returnLogistics.operations + " опер.)");
      console.log("      6. ИТОГО ЛОГИСТИКА 1 ШТ: " + avgTotalLogisticsPerOp.toFixed(2) + " руб./опер. (" + totalLogisticsOperations + " опер.)");
      
      // 📊 ОБЩИЕ СУММЫ ПО МЕТРИКАМ
      console.log("   📊 ОБЩИЕ СУММЫ:");
      console.log("      1. Оплата эквайринга: " + data.acquiring.amount.toFixed(2) + " руб.");
      console.log("      2. Звёздные товары: " + data.stars.amount.toFixed(2) + " руб.");
      console.log("      3. Доставка (логистика): " + data.delivery.amount.toFixed(2) + " руб.");
      console.log("      4. Курьер (последняя миля): " + data.lastMile.amount.toFixed(2) + " руб.");
      console.log("      5. Обратная логистика (возвраты): " + data.returnLogistics.amount.toFixed(2) + " руб.");
      console.log("      6. ИТОГО ЛОГИСТИКА: " + totalLogisticsAmount.toFixed(2) + " руб.");
      
      // ✅ ДОБАВЛЯЕМ ДАННЫЕ ДЛЯ ЗАПИСИ В ТАБЛИЦУ
      sheetData.push({
        id:Number(sku), // SKU как идентификатор
        delivery: avgTotalLogisticsPerOp // Значение "ИТОГО ЛОГИСТИКА 1 ШТ"
      });
    });
    
    // ✅ ВЫЗЫВАЕМ ФУНКЦИЮ ДЛЯ ЗАПИСИ В ТАБЛИЦУ
    console.log("\n💾 ЗАПИСЬ ДАННЫХ В ТАБЛИЦУ..."+ sheetData);
    writeToSheetLITEsku(sheetData);
        
    console.log("✅ Данные успешно записаны в столбец 'delivery'");
    
    return {
      operations: allOperations,
      skuData: skuData,
      totalStats: totalStats,
      allSKU: sortedSKU,
      sheetData: sheetData // Возвращаем данные для отладки
    };
    
  } catch (error) {
    console.log("Ошибка при выполнении запроса: " + error.toString());
    return null;
  }
}

// Вспомогательная функция для получения названия месяца
function getMonthName(monthNumber) {
  var months = [
    "январь", "февраль", "март", "апрель", "май", "июнь",
    "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"
  ];
  return months[monthNumber - 1] || "неизвестный месяц";
}