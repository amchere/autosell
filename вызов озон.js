function callOZON(url, options) {
  var success = false;
  while (!success) {
    try {
      var response = UrlFetchApp.fetch(url, options);
      var data = JSON.parse(response.getContentText());

      // Если код ошибки равен 8 (превышен лимит запросов в минуту), ждем и повторяем запрос
      if (data.code === 8) {
        Logger.log("Превышен лимит запросов в минуту. Ждем 2 секунды...");
        Utilities.sleep(2000);
      } else {
        success = true;
      }
    } catch (e) {
      var spreadsheet = SpreadsheetApp.getActive();
      spreadsheet.toast('Ждем 2 секунды...', 'Ошибка на Озоне!', 3);
      Logger.log("Ждем 2 секунды...', 'Ошибка на Озоне!");
      Logger.log(url+" ")
      Logger.log(response)
      Utilities.sleep(2000);
    }
  }
  return data;
}
