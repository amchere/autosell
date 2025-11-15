function fetchTikTokVideo() {
  var apiKeyTikTok = '87658df9damshe1c2dc4767fd0a7p1f1ed2jsn13d8f884e9da';  // Ваш ключ API
  var videoUrlTikTok = encodeURIComponent('https://www.tiktok.com/@sergeystasov/video/6870021762789444866');  // Вставьте URL видео здесь
  var apiUrlTikTok = 'https://tiktok-video-downloader-api.p.rapidapi.com/media?videoUrl=' + videoUrlTikTok;  // Конечная точка API с параметром URL

  var optionsTikTok = {
    'method': 'GET',
    'headers': {
      'x-rapidapi-key': apiKeyTikTok,
      'x-rapidapi-host': 'tiktok-video-downloader-api.p.rapidapi.com',
      'muteHttpExceptions': true  // Для получения полного ответа сервера
    }
  };

  try {
    var responseTikTok = UrlFetchApp.fetch(apiUrlTikTok, optionsTikTok);
    var contentTikTok = responseTikTok.getContentText();
    Logger.log('Response: ' + contentTikTok);
    
    var jsonResponseTikTok = JSON.parse(contentTikTok);
    var downloadUrlTikTok = jsonResponseTikTok.downloadUrl;  // Извлекаем downloadUrl непосредственно из ответа
    
    Logger.log('Download URL: ' + downloadUrlTikTok);
    
    // Скачиваем и сохраняем видео
    if (downloadUrlTikTok) {
      var fileUrlTikTok = downloadAndSaveTikTokVideo(downloadUrlTikTok);
      showTikTokPopup(fileUrlTikTok);  // Показываем всплывающее окно с активной ссылкой
    }
  } catch (errorTikTok) {
    Logger.log('Ошибка при скачивании видео: ' + errorTikTok.message);
  }
}

function downloadAndSaveTikTokVideo(downloadUrlTikTok) {
  try {
    var responseTikTokDownload = UrlFetchApp.fetch(downloadUrlTikTok);
    var blobTikTok = responseTikTokDownload.getBlob();
    
    // Создаем динамическое имя файла на основе текущей даты и времени
    var dateTikTok = new Date();
    var timestampTikTok = dateTikTok.getFullYear() + '-' + (dateTikTok.getMonth() + 1) + '-' + dateTikTok.getDate() + '_' + 
                          dateTikTok.getHours() + '-' + dateTikTok.getMinutes() + '-' + dateTikTok.getSeconds();
    var fileNameTikTok = 'video_' + timestampTikTok + '.mp4';  // Имя файла с добавленным временным штампом
    
    var fileTikTok = DriveApp.createFile(blobTikTok).setName(fileNameTikTok);
    Logger.log('Video saved: ' + fileTikTok.getUrl());
    return fileTikTok.getUrl();
  } catch (errorTikTok) {
    Logger.log('Ошибка при сохранении видео: ' + errorTikTok.message);
    return null;
  }
}

function showTikTokPopup(fileUrlTikTok) {
  var htmlOutputTikTok = HtmlService.createHtmlOutput('<p>Видео было успешно загружено. <a href="' + fileUrlTikTok + '" target="_blank">Посмотреть видео</a></p>')
      .setWidth(300)
      .setHeight(200);
  SpreadsheetApp.getUi().showModalDialog(htmlOutputTikTok, 'Ссылка на видео');
}


