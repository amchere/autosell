function updateTimersPerKAB() {
  const statusUrl = 'https://api-seller.ozon.ru/v1/product/action/timer/status'; // URL для получения статуса
  const updateUrl = 'https://api-seller.ozon.ru/v1/product/action/timer/update'; // URL для обновления таймера

  // Преобразование массивов
  IDValues = IDValues.map(Number);
  const KAB = dataObjects['KAB'].map(Number);
  const STOK = dataObjects["result.items.stocks.stocks.present"].map(Number);

  // Группируем ID по KAB, фильтруя только те, у которых STOK > 0
  const idsByKAB = {};
  KAB.forEach((kabValue, index) => {
    if (STOK[index] > 0) { // Добавляем только те, у которых запас больше 0
      if (!idsByKAB[kabValue]) {
        idsByKAB[kabValue] = [];
      }
      idsByKAB[kabValue].push(IDValues[index]);
    }
  });

  // Перебираем каждый KAB
  Object.keys(idsByKAB).forEach(kabValue => {
    const clientIndex = parseInt(kabValue, 10);
    const headers = {
      "Content-Type": "application/json",
      "Client-Id": Clientid[clientIndex][0],
      "Api-Key": Apikey[clientIndex][0]
    };

    // Формируем одинаковый payload для обоих запросов
    const payload = {
      product_ids: idsByKAB[kabValue]
    };

    Logger.log(`Payload для KAB ${kabValue}: ${JSON.stringify(payload, null, 2)}`);
    Logger.log(`Client-Id: ${Clientid[clientIndex][0]}, Api-Key: ${Apikey[clientIndex][0]}`);

    // Запрос на получение статуса (POST)
    const statusOptions = {
      method: 'post',
      contentType: 'application/json',
      headers: headers,
      payload: JSON.stringify(payload),
      muteHttpExceptions: true // Получаем полный ответ даже в случае ошибки
    };

    try {
      const statusResponse = UrlFetchApp.fetch(statusUrl, statusOptions);
      Logger.log(`KAB: ${kabValue}, Client-Id: ${Clientid[clientIndex][0]} - Status Response code: ${statusResponse.getResponseCode()}`);

      // Парсим ответ сервера и логируем данные
      if (statusResponse.getResponseCode() === 200) {
        const statusData = JSON.parse(statusResponse.getContentText());
        Logger.log("Статусы товаров:");
        statusData.statuses.forEach(item => {
          Logger.log(`product_id: ${item.product_id}, min_price_for_auto_actions_enabled: ${item.min_price_for_auto_actions_enabled}, expired_at: ${item.expired_at}`);
        });
      } else {
        Logger.log(`Ошибка при запросе статуса: ${statusResponse.getContentText()}`);
      }
    } catch (e) {
      Logger.log(`KAB: ${kabValue}, Client-Id: ${Clientid[clientIndex][0]} - Ошибка при запросе статуса: ${e}`);
    }

    // Запрос на обновление таймера (POST)
    const updateOptions = {
      method: 'post',
      contentType: 'application/json',
      headers: headers,
      payload: JSON.stringify(payload),
      muteHttpExceptions: true // Получаем полный ответ даже в случае ошибки
    };

    try {
      const response = UrlFetchApp.fetch(updateUrl, updateOptions);
      Logger.log(`KAB: ${kabValue}, Client-Id: ${Clientid[clientIndex][0]} - Update Response code: ${response.getResponseCode()}`);

      // Парсим ответ сервера и логируем данные
      if (response.getResponseCode() === 200) {
        const updateData = JSON.parse(response.getContentText());
        Logger.log("Результаты обновления таймеров:");
        updateData.statuses.forEach(item => {
          Logger.log(`product_id: ${item.product_id}, min_price_for_auto_actions_enabled: ${item.min_price_for_auto_actions_enabled}, expired_at: ${item.expired_at}`);
        });
      } else {
        Logger.log(`Ошибка при обновлении: ${response.getContentText()}`);
      }
    } catch (e) {
      Logger.log(`KAB: ${kabValue}, Client-Id: ${Clientid[clientIndex][0]} - Ошибка при обновлении: ${e}`);
    }
  });
}