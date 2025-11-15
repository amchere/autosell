function getCampaign() {
  var tokens = TOKEN(); // Получаем массив токенов
  Logger.log("tokens.length: " + tokens.length);

  for (var t = 0; t < tokens.length; t++) {
    var accessTokenValue = tokens[t]; // Берём каждый токен по очереди
    Logger.log("accessTokenValue: " + accessTokenValue);

    var getOptions = {
      'method': 'get',
      'headers': {
        'Authorization': "Bearer " + accessTokenValue,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        "muteHttpExceptions": true
      }
    };

    try {
      var response = UrlFetchApp.fetch('https://api-performance.ozon.ru/api/client/campaign', getOptions);
      var data = JSON.parse(response.getContentText());

      var campaignObjectsForSelectedSKU = [];
      var currentDate = new Date();
      var pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 59);

      for (var i = 0; i < data.list.length; i++) {
        var fromDate = new Date(data.list[i].fromDate);
        var toDate = new Date(data.list[i].toDate);

        if (data.list[i].state !== "CAMPAIGN_STATE_ARCHIVED" && (!data.list[i].toDate || toDate >= pastDate)) {
          var campaignObjects;
          if (data.list[i].advObjectType === "SKU") {
            campaignObjects = getCampaignObjects(accessTokenValue, data.list[i].id);
          } else if (data.list[i].advObjectType === "SEARCH_PROMO" && data.list[i].title === "Продвижение в поиске — все товары") {
            Logger.log("data.list[i].title: " + data.list[i].title);
            campaignObjects = getSearchPromoProducts(accessTokenValue, data.list[i].id);
          }

          if (campaignObjects !== null) {
            campaignObjectsForSelectedSKU = campaignObjectsForSelectedSKU.concat(campaignObjects);
          }
        }
      }

      // Удаление дубликатов из campaignObjectsForSelectedSKU
      var uniqueCampaignObjects = [];
      var map = {};

      for (var i = 0; i < campaignObjectsForSelectedSKU.length; i++) {
        if (!map[campaignObjectsForSelectedSKU[i].id]) {
          map[campaignObjectsForSelectedSKU[i].id] = true;
          uniqueCampaignObjects.push(campaignObjectsForSelectedSKU[i]);
        }
      }

      Logger.log("uniqueCampaignObjects: " + JSON.stringify(uniqueCampaignObjects));

      // Начинаем обработку статистики с первого токена и нулевого индекса
      fetchStatisticsReport(uniqueCampaignObjects, 0, 0);

    } catch (e) {
      Logger.log('Ошибка при получении кампаний: ' + e.message);
    }
  }
}

function getCampaignObjects(accessTokenValue, campaignId) {
  Logger.log('getCampaignObjects ');

  Logger.log('campaignId с ID ' + campaignId);
  var getOptions = {
    'method': 'get',
    'headers': {
      'Authorization': "Bearer " + accessTokenValue,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      "muteHttpExceptions": true
    }
  };

  try {
    var response = UrlFetchApp.fetch('https://api-performance.ozon.ru/api/client/campaign/' + campaignId + '/objects', getOptions);
    var data = JSON.parse(response.getContentText());
    var campaignObjectsForThisCampaign = [];

    for (var i = 0; i < data.list.length; i++) {
      if (IDSKU.includes(Number(data.list[i].id))) {
        // Сохраняем ID кампании вместо SKU товара
        campaignObjectsForThisCampaign.push({ id: campaignId });
      }
    }
    return campaignObjectsForThisCampaign;
  } catch (e) {
    Logger.log('Ошибка при получении данных для кампании с ID ' + campaignId + ': ' + e.message);
    return null;
  }
}

function getSearchPromoProducts(accessTokenValue, campaignId) {
  Logger.log('getSearchPromoProducts ');
  Logger.log('campaignId с ID ' + campaignId);

  var postOptions = {
    'method': 'post',
    'headers': {
      'Authorization': "Bearer " + accessTokenValue,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    'muteHttpExceptions': true,
    'payload': JSON.stringify({
      'page': 1,
      'pageSize': 1000
    })
  };
  var campaignObjectsForThisCampaign = [];

  try {
    var responseProducts = UrlFetchApp.fetch('https://api-performance.ozon.ru/api/client/campaign/search_promo/v2/products', postOptions);
    var dataProducts = JSON.parse(responseProducts.getContentText());

    for (var i = 0; i < dataProducts.products.length; i++) {
      if (IDSKU.includes(Number(dataProducts.products[i].sku))) {
        // Сохраняем ID кампании вместо SKU товара
        campaignObjectsForThisCampaign.push({ id: campaignId });
        break;
      }
    }
    return campaignObjectsForThisCampaign;
  } catch (e) {
    Logger.log('Ошибка при получении данных для кампании с ID ' + campaignId + ': ' + e.message);
    return null;
  }
}
