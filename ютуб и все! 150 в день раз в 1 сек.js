function fetchYouTubeShortsVideo() {
  var apiKeyYouTube = '87658df9damshe1c2dc4767fd0a7p1f1ed2jsn13d8f884e9da';  // Ваш ключ API
  var videoUrlYouTube = encodeURIComponent('https://www.youtube.com/shorts/DHiFwgYfrAY');  // Вставьте URL видео здесь
  var apiUrlYouTube = 'https://aiov-download-youtube-videos.p.rapidapi.com/api/video_info?url=' + videoUrlYouTube;  // Конечная точка API с параметром URL

  var optionsYouTube = {
    'method': 'GET',
    'headers': {
      'x-rapidapi-key': apiKeyYouTube,
      'x-rapidapi-host': 'aiov-download-youtube-videos.p.rapidapi.com'
    }
  };

  try {
    var responseYouTube = UrlFetchApp.fetch(apiUrlYouTube, optionsYouTube);
    var contentYouTube = responseYouTube.getContentText();
    Logger.log('Response: ' + contentYouTube);
    
    var jsonResponseYouTube = JSON.parse(contentYouTube);
    var downloadUrlYouTube = jsonResponseYouTube.download[0].url;  // Извлекаем URL из массива download
    
    Logger.log('Download URL: ' + downloadUrlYouTube);
    
    // Скачиваем и сохраняем видео
    if (downloadUrlYouTube) {
      var fileUrlYouTube = downloadAndSaveYouTubeShortsVideo(downloadUrlYouTube);
      showYouTubeShortsPopup(fileUrlYouTube);  // Показываем всплывающее окно с активной ссылкой
    }
  } catch (errorYouTube) {
    Logger.log('Ошибка при скачивании видео: ' + errorYouTube.message);
  }
}

function downloadAndSaveYouTubeShortsVideo(downloadUrlYouTube) {
  try {
    var responseYouTubeDownload = UrlFetchApp.fetch(downloadUrlYouTube);
    var blobYouTube = responseYouTubeDownload.getBlob();
    
    // Создаем динамическое имя файла на основе текущей даты и времени
    var dateYouTube = new Date();
    var timestampYouTube = dateYouTube.getFullYear() + '-' + (dateYouTube.getMonth() + 1) + '-' + dateYouTube.getDate() + '_' + 
                           dateYouTube.getHours() + '-' + dateYouTube.getMinutes() + '-' + dateYouTube.getSeconds();
    var fileNameYouTube = 'video_' + timestampYouTube + '.mp4';  // Имя файла с добавленным временным штампом
    
    var fileYouTube = DriveApp.createFile(blobYouTube).setName(fileNameYouTube);
    Logger.log('Video saved: ' + fileYouTube.getUrl());
    return fileYouTube.getUrl();
  } catch (errorYouTube) {
    Logger.log('Ошибка при сохранении видео: ' + errorYouTube.message);
    return null;
  }
}

function showYouTubeShortsPopup(fileUrlYouTube) {
  var htmlOutputYouTube = HtmlService.createHtmlOutput('<p>Видео было успешно загружено. <a href="' + fileUrlYouTube + '" target="_blank">Посмотреть видео</a></p>')
      .setWidth(300)
      .setHeight(200);
  SpreadsheetApp.getUi().showModalDialog(htmlOutputYouTube, 'Ссылка на видео');
}


