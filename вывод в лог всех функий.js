function findFunctionsReferencingSheet() {  //// не работает нужна кредитка
    const projectId = 'MK-JbRF2Ka2w_b7-tthiXeCIjLVo2UNCK'; // Ваш project ID
    const code = getAllProjectCode(projectId);
    if (code === '') {
        Logger.log('No code retrieved from the script files.');
        return;
    }

    const functions = extractFunctionNames(code);
    if (functions.length === 0) {
        Logger.log('No functions found in the script code.');
        return;
    }

    Logger.log('Functions found:');
    functions.forEach(fn => Logger.log(`Function found: ${fn}`));
}

function getAllProjectCode(projectId) {
    const url = `https://script.googleapis.com/v1/projects/${projectId}/content`;
    const options = {
        method: 'get',
        headers: {
            'Authorization': `Bearer ${ScriptApp.getOAuthToken()}`
        },
        muteHttpExceptions: true
    };

    const response = UrlFetchApp.fetch(url, options);
 Logger.log('response'+response);
    let code = '';
    if (response.getResponseCode() === 200) {
        const json = JSON.parse(response.getContentText());
        if (json.files) {
            json.files.forEach(file => {
                if (file.type === 'SERVER_JS') {
                    code += file.source;
                }
            });
        } else {
            Logger.log('No script files in the project content.');
        }
    } else {
        Logger.log('Failed to retrieve project content:', response.getContentText());
    }

    return code;
}

function extractFunctionNames(code) {
    const regex = /function\s+(\w+)/g;
    let match;
    const functions = [];

    while ((match = regex.exec(code)) !== null) {
        functions.push(match[1]);
    }

    return functions;
}
