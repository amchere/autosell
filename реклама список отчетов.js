function listReports() {
  var tokens = TOKEN();
  Logger.log(tokens);

  for (var t = 0; t < tokens.length; t++) {
    var accessTokenValue = tokens[t];
     Logger.log(accessTokenValue);
  var url = 'https://api-performance.ozon.ru:443/api/client/statistics/list';
  var options = {
    method: 'get',
    headers: {
      'Authorization': "Bearer " + accessTokenValue,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  };

  var response = UrlFetchApp.fetch(url, options);
  var data = JSON.parse(response.getContentText());

  Logger.log(data);
}
}