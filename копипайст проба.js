// Конфигурация
const CONFIG = {
  PLAGIARISM_COLUMNS: {
    TEXT_MATCHES: 'Текстовые совпадения',
    IMAGE_MATCHES: 'Дубликаты изображений'
  },
  SIMILARITY_THRESHOLD: 0.85,
  API_DELAY: 1000,
  MAX_PRODUCTS: 2 // Уменьшаем для тестирования
};

// Добавляем глобальный обработчик ошибок
function onOpen1111() {
  SpreadsheetApp.getUi()
    .createMenu('Проверка плагиата')
    .addItem('Запустить проверку', 'checkPlagiarismFull')
    .addToUi();
}

function checkPlagiarismFull() {
  try {
    console.time("Общее время выполнения");
    Logger.log("======= НАЧАЛО ПРОВЕРКИ =======\nВерсия скрипта: 1.1");
    
    // Инициализация
    Logger.log("Инициализация данных...");
    initialize();
    Logger.log("Найдено товаров: %s", IDValues.length);
    
    // Проверка ключей API
    if (!Clientid[0] || !Apikey[0]) {
      throw new Error("Не найдены API ключи! Проверьте лист AUTOsellSetup");
    }

    // Основной цикл
    IDValues.forEach((productId, index) => {
      console.time(`Товар ${productId}`);
      processProduct(productId, index);
      console.timeEnd(`Товар ${productId}`);
    });

    console.timeEnd("Общее время выполнения");
    Logger.log("======= ПРОВЕРКА ЗАВЕРШЕНА =======");

  } catch (e) {
    Logger.log("КРИТИЧЕСКАЯ ОШИБКА: %s\n%s", e.message, e.stack);
    SpreadsheetApp.getUi().alert("Ошибка: " + e.message);
  }
}

function processProduct(productId, index) {
  try {
    Logger.log("\n=== Товар %s (%s/%s) ===", 
      productId, index + 1, IDValues.length);
    
    const HEADERS = {
      "Client-Id": Clientid[0],
      "Api-Key": Apikey[0],
      "Content-Type": "application/json"
    };

    // Получаем данные
    Logger.log("Запрос данных товара...");
    const productData = getProductData(productId, HEADERS);
    
    // Проверки
    if (!productData.description) {
      Logger.log("Нет описания для проверки");
    }
    
    if (productData.images.length === 0) {
      Logger.log("Нет изображений для проверки");
    }

    // Поиск совпадений
    Logger.log("Поиск текстовых совпадений...");
    const textMatches = checkTextMatches(productData.description, HEADERS);
    
    Logger.log("Проверка изображений...");
    const imageMatches = checkImageMatches(productData.images);

    // Результаты
    Logger.log("Найдено совпадений: Текст - %s, Изображения - %s", 
      textMatches.length, imageMatches.length);
    
    writeResults(index, textMatches, imageMatches);

    Utilities.sleep(CONFIG.API_DELAY);

  } catch (e) {
    Logger.log("ОШИБКА: %s\n%s", e.message, e.stack);
  }
}

// Дополняем getProductData
function getProductData(productId, headers) {
  try {
    Logger.log("Отправка запроса к API...");
    const response = UrlFetchApp.fetch("https://api-seller.ozon.ru/v2/product/info", {
      muteHttpExceptions: true, // Важно для обработки HTTP ошибок
      method: "post",
      headers: headers,
      payload: JSON.stringify({ product_id: productId }),
      contentType: "application/json"
    });
    
    Logger.log("Статус ответа: %s", response.getResponseCode());
    
    if (response.getResponseCode() !== 200) {
      throw new Error(`API Error: ${response.getContentText()}`);
    }

    const data = JSON.parse(response.getContentText());
    return {
      description: data.result?.description || "",
      images: data.result?.images?.map(img => img.url) || []
    };
    
  } catch (e) {
    Logger.log("Ошибка запроса: %s", e.message);
    throw e;
  }
}