 

function fetchInstagramVideo() {
  var apiKeyInstagram = '87658df9damshe1c2dc4767fd0a7p1f1ed2jsn13d8f884e9da';  // Ваш ключ API
   var videoUrlInstagram = 'https://www.instagram.com/reel/DCOuQX6MKPo/?igsh=M2dpZHp4ZWZ1a3lt';  // Вставьте URL видео здесь
  var apiUrlInstagram = 'https://snap-video3.p.rapidapi.com/download';

  var payloadInstagram = {
    'url': videoUrlInstagram
  };

  var optionsInstagram = {
    'method': 'POST',
    'headers': {
      'x-rapidapi-key': apiKeyInstagram,
      'x-rapidapi-host': 'snap-video3.p.rapidapi.com',
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    'payload': payloadInstagram,
    'muteHttpExceptions': true  // Для получения полного ответа сервера
  };

  try {
    var responseInstagram = UrlFetchApp.fetch(apiUrlInstagram, optionsInstagram);
    var contentInstagram = responseInstagram.getContentText();
    Logger.log('Response: ' + contentInstagram);
    
    var jsonResponseInstagram = JSON.parse(contentInstagram);
    var downloadUrlInstagram = jsonResponseInstagram.medias[0].url;  // Извлекаем URL из массива medias
    
    Logger.log('Download URL: ' + downloadUrlInstagram);
    
    // Извлечение хештегов из описания
    var hashtagsInstagram = jsonResponseInstagram.title.match(/#[^\s#]+/g) || [];
   
    Logger.log('Hashtags: ' + hashtagsInstagram.join(', '));
    
    // Скачиваем и сохраняем видео
    if (downloadUrlInstagram) {
      var fileUrlInstagram = downloadAndSaveInstagramVideo(downloadUrlInstagram);
      showInstagramPopup(fileUrlInstagram);  // Показываем всплывающее окно с активной ссылкой
    }
  } catch (errorInstagram) {
    Logger.log('Ошибка при скачивании видео: ' + errorInstagram.message);
  }
}

function downloadAndSaveInstagramVideo(downloadUrlInstagram) {
  try {
    var responseInstagramDownload = UrlFetchApp.fetch(downloadUrlInstagram);
    var blobInstagram = responseInstagramDownload.getBlob();
    
    // Создаем динамическое имя файла на основе текущей даты и времени
    var dateInstagram = new Date();
    var timestampInstagram = dateInstagram.getFullYear() + '-' + (dateInstagram.getMonth() + 1) + '-' + dateInstagram.getDate() + '_' + 
                             dateInstagram.getHours() + '-' + dateInstagram.getMinutes() + '-' + dateInstagram.getSeconds();
    var fileNameInstagram = 'video_' + timestampInstagram + '.mp4';  // Имя файла с добавленным временным штампом
    
    var fileInstagram = DriveApp.createFile(blobInstagram).setName(fileNameInstagram);
    Logger.log('Video saved: ' + fileInstagram.getUrl());
    return fileInstagram.getUrl();
  } catch (errorInstagram) {
    Logger.log('Ошибка при сохранении видео: ' + errorInstagram.message);
    return null;
  }
}

function showInstagramPopup(fileUrlInstagram) {
  var htmlOutputInstagram = HtmlService.createHtmlOutput('<p>Видео было успешно загружено. <a href="' + fileUrlInstagram + '" target="_blank">Посмотреть видео</a></p>')
      .setWidth(300)
      .setHeight(200);
  SpreadsheetApp.getUi().showModalDialog(htmlOutputInstagram, 'Ссылка на видео');
}

