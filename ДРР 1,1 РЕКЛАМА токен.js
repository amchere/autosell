function TOKEN() {
  var tokens = [];
  var maxRetries = 3;

  for (var i = 0; i < lastRowApikey - 2; i++) {
    var url = 'https://api-performance.ozon.ru/api/client/token';
    var data = {
      'client_id': client_idPERF[i][0],
      'client_secret': client_secretPERF[i][0],
      'grant_type': 'client_credentials'
    };
    var options = {
      'method': 'post',
      'contentType': 'application/json',
      'payload': JSON.stringify(data),
      'muteHttpExceptions': true
    };

    var success = false;
    for (var attempt = 0; attempt < maxRetries; attempt++) {
      try {
        var response = UrlFetchApp.fetch(url, options);
        var jsonResponse = JSON.parse(response.getContentText());

        if (response.getResponseCode() === 200 && jsonResponse.access_token) {
          var access_token = jsonResponse.access_token;
          tokens.push(access_token);
          success = true;
          break; // Прекратить попытки при успешном ответе
        } else {
          Logger.log("No access token in response: " + response.getContentText());
        }
      } catch (e) {
        Logger.log("Error fetching token, attempt " + (attempt + 1) + ": " + e.message);
      }
      Utilities.sleep(1000); // Задержка перед повторной попыткой
    }

    if (!success) {
      Logger.log("Failed to fetch token after " + maxRetries + " attempts for client_id: " + client_idPERF[i][0]);
    }
  }
  return tokens;
}

function getStatistics(access_token) {
  var baseUrl = 'https://api-performance.ozon.ru/api/client/statistics/list';
  var page = 1;
  var pageSize = 100;

  var url = baseUrl + '?page=' + page + '&pageSize=' + pageSize;
  var headers = {
    'Authorization': 'Bearer ' + access_token,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };

  var options = {
    'method': 'get',
    'headers': headers,
    'muteHttpExceptions': true
  };

  try {
    var response = UrlFetchApp.fetch(url, options);
    if (response.getResponseCode() === 200) {
      var data = JSON.parse(response.getContentText());
      Logger.log(data);
    } else {
      Logger.log("Error fetching statistics: " + response.getContentText());
    }
  } catch (e) {
    Logger.log("Error fetching statistics: " + e.message);
  }
}
