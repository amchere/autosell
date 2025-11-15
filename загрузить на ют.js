function uploadVideo1212() {
  var oauthConfig = UrlFetchApp.addOAuthService('youtube');
  oauthConfig.setAuthorizationBaseUrl('https://accounts.google.com/o/oauth2/auth');
  oauthConfig.setTokenUrl('https://accounts.google.com/o/oauth2/token');
  oauthConfig.setClientId('YOUR_CLIENT_ID');
  oauthConfig.setClientSecret('YOUR_CLIENT_SECRET');
  oauthConfig.setCallbackFunction('authCallback');
  oauthConfig.setPropertyStore(PropertiesService.getUserProperties());
  oauthConfig.setScope('https://www.googleapis.com/auth/youtube.upload');

  var video = UrlFetchApp.fetch('https://example.com/path/to/your/video.mp4');
  var boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
  var payload = '--' + boundary + '\r\n' +
                'Content-Disposition: form-data; name="snippet"\r\n\r\n' +
                '{"title": "Название видео", "description": "Описание видео", "tags": ["тег1", "тег2"], "categoryId": "22"}\r\n' +
                '--' + boundary + '\r\n' +
                'Content-Disposition: form-data; name="status"\r\n\r\n' +
                '{"privacyStatus": "public"}\r\n' +
                '--' + boundary + '\r\n' +
                'Content-Disposition: form-data; name="media"; filename="video.mp4"\r\n' +
                'Content-Type: video/mp4\r\n\r\n' +
                video.getContentText() + '\r\n' +
                '--' + boundary + '--';

  var options = {
    method: 'post',
    contentType: 'multipart/related; boundary=' + boundary,
    payload: payload,
    headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken()
    }
  };

  var response = UrlFetchApp.fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=multipart&part=snippet,status', options);
  Logger.log(response.getContentText());
}

function authCallback(request) {
  var oauthService = OAuth2.createService('youtube')
    .setAuthorizationBaseUrl('https://accounts.google.com/o/oauth2/auth')
    .setTokenUrl('https://accounts.google.com/o/oauth2/token')
    .setClientId('YOUR_CLIENT_ID')
    .setClientSecret('YOUR_CLIENT_SECRET')
    .setCallbackFunction('authCallback')
    .setPropertyStore(PropertiesService.getUserProperties())
    .setScope('https://www.googleapis.com/auth/youtube.upload');

  var authorized = oauthService.handleCallback(request);
  if (authorized) {
    uploadVideo();
  } else {
    Logger.log('Authorization failed.');
  }
}
