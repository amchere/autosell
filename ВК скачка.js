function fetchPage(url) {
  try {
    var response = UrlFetchApp.fetch(url, {followRedirects: true});
    Logger.log('HTTP Response Code: ' + response.getResponseCode());
    var content = response.getContentText();
    return content;
  } catch (error) {
    Logger.log('Ошибка при скачивании страницы: ' + error.message);
    return null;
  }
}

function downloadVideosFromPage() {
  var startUrl = 'https://vkvideo.ru/video-174068266_456241604';  // Замените на начальную ссылку
  Logger.log('Начало процесса загрузки видео со страницы: ' + startUrl);
  var htmlContent = fetchPage(startUrl);
  if (htmlContent) {
    Logger.log('Страница загружена успешно.');
    Logger.log('Содержимое страницы: ' + htmlContent.substring(0, 1000));  // Логирование первых 1000 символов HTML для проверки
    var videoLinks = extractVideoLinks(htmlContent);
    if (videoLinks.length > 0) {
      Logger.log('Начало загрузки видео.');
      downloadVideos(videoLinks);
      Logger.log('Процесс загрузки видео завершен.');
    } else {
      Logger.log('Видео ссылки не найдены.');
    }
  } else {
    Logger.log('Не удалось получить содержимое страницы.');
  }
}

function extractVideoLinks(htmlContent) {
  try {
    var videoLinks = [];
    var regex = /<video[^>]*src=["']([^"']+)["']/g;
    var match;
    
    while ((match = regex.exec(htmlContent)) !== null) {
      videoLinks.push(match[1]);
    }
    
    Logger.log('Найденные видео ссылки: ' + videoLinks.join(', '));
    return videoLinks;
  } catch (error) {
    Logger.log('Ошибка при извлечении видео ссылок: ' + error.message);
    return [];
  }
}

function downloadVideos(videoLinks) {
  videoLinks.forEach(function(link) {
    try {
      var response = UrlFetchApp.fetch(link);
      Logger.log('HTTP Response Code for video: ' + response.getResponseCode());
      var blob = response.getBlob();
      var fileName = link.split('/').pop();
      DriveApp.createFile(blob).setName(fileName);
      Logger.log('Video downloaded: ' + fileName);
    } catch (error) {
      Logger.log('Ошибка при скачивании видео: ' + error.message);
    }
  });
}

