
var WBapi = sheetAUTOsellSetup.getRange("L1").getValue();

function copywb() {
    var IDValues = dataObjects['КОПИРОВАТЬ НА ВБ'];

    var url = 'https://suppliers-api.wildberries.ru/content/v2/object/parent/all';
    var options = {
        'method' : 'get',
        'headers': {
            'Authorization': WBapi // Замените на ваш API-ключ
        },
        'params': {
            'locale': 'ru' // Выберите язык (ru, en, zh)
        }
    };
    var response = UrlFetchApp.fetch(url, options);
    var data = JSON.parse(response.getContentText()).data; // Исправлено здесь
    Logger.log(data.length); // Исправлено здесь
  
    var form = '<form id="myForm">';
    for (var i = 0; i < data.length; i++) {
        if (data[i].isVisible) {
            form += '<input type="checkbox" id="' + data[i].id + '" name="' + data[i].name + '" value="' + data[i].name + '"><label for="' + data[i].id + '"> ' + data[i].name + '</label><br>';
        }
    }

   form += '<button type="button" onclick="submitForm()">Submit</button></form>';
    form += '<script>function submitForm() { var formElements = document.getElementById(\'myForm\').elements; var data = {}; for (var i = 0; i < formElements.length; i++) { if (formElements[i].type == "checkbox" && formElements[i].checked) { data[formElements[i].id] = formElements[i].value; } } google.script.run.withSuccessHandler(google.script.host.close).processForm(data); }</script>';
    var htmlOutput = HtmlService.createHtmlOutput(form)
        .setWidth(400)
        .setHeight(300);
    SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'My Custom Dialog');
}



function processForm(data) {
    for (var id in data) {
        // Здесь вы можете добавить код для выполнения запроса GET к API Wildberries
        var url = 'https://suppliers-api.wildberries.ru/content/v2/object/all';
        var options = {
            'method' : 'get',
            'headers': {
                'Authorization': WBapi // Замените на ваш API-ключ
            },
            'params': {
                'locale': 'ru', // Выберите язык (ru, en, zh)
                'parentID': id // Используйте ID выбранной категории
            }
        };
        var response = UrlFetchApp.fetch(url, options);
        var data = JSON.parse(response.getContentText());
        Logger.log(data);
    }
}