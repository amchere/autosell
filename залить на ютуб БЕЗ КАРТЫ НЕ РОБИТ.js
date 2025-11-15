function myFunction() {
  // Импортируйте необходимые библиотеки
const {google} = require('googleapis');
const OAuth2 = google.auth.OAuth2;

// Инициализируйте OAuth2 клиент
const oauth2Client = new OAuth2(
  YOUR_CLIENT_ID,
  YOUR_CLIENT_SECRET,
  YOUR_REDIRECT_URL
);

// Установите токены доступа
oauth2Client.setCredentials({
  access_token: 'YOUR_ACCESS_TOKEN',
  refresh_token: 'YOUR_REFRESH_TOKEN',
  scope: 'https://www.googleapis.com/auth/youtube.upload',
  token_type: 'Bearer',
  expiry_date: true
});

// Инициализируйте YouTube API
const youtube = google.youtube({
  version: 'v3',
  auth: oauth2Client
});

// Функция для загрузки видео
function uploadVideo(fileId) {
  // Получите файл с Google Диска
  const drive = google.drive({version: 'v3', auth: oauth2Client});
  drive.files.get(
    {fileId: fileId, alt: 'media'},
    {responseType: 'stream'},
    (err, res) => {
      if (err) {
        console.error('Error fetching video from Google Drive:', err);
        return;
      }
      const videoStream = res.data;

      // Настройте параметры загрузки видео на YouTube
      youtube.videos.insert(
        {
          part: 'snippet,status',
          requestBody: {
            snippet: {
              title: 'Video Title',
              description: 'Video Description',
              tags: ['tag1', 'tag2'],
              categoryId: '22' // категория, к которой относится видео
            },
            status: {
              privacyStatus: 'public' // или 'private', 'unlisted'
            }
          },
          media: {
            body: videoStream
          }
        },
        (err, data) => {
          if (err) {
            console.error('Error uploading video to YouTube:', err);
            return;
          }
          console.log('Video uploaded successfully:', data);
        }
      );
    }
  );
}

// Пример вызова функции uploadVideo
uploadVideo('YOUR_DRIVE_FILE_ID');

}
