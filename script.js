// Базовые функции для работы с API
class GreenApiService {
    constructor() {
        this.apiUrl = '';
    }

    // Формируем базовый URL для API запросов
    getBaseUrl(idInstance, apiTokenInstance) {
        return `https://${idInstance.split('')[0]}.api.green-api.com/waInstance${idInstance}`;
    }

    // Общая функция для выполнения API запросов
    async makeApiRequest(method, idInstance, apiTokenInstance, endpoint, body = null) {
        const url = `${this.getBaseUrl(idInstance, apiTokenInstance)}/${endpoint}`;
        
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            const data = await response.json();
            return data;
        } catch (error) {
            return { error: error.message };
        }
    }

    // Метод getSettings
    async getSettings(idInstance, apiTokenInstance) {
        return await this.makeApiRequest('GET', idInstance, apiTokenInstance, 'getSettings/');
    }

    // Метод getStateInstance
    async getStateInstance(idInstance, apiTokenInstance) {
        return await this.makeApiRequest('GET', idInstance, apiTokenInstance, 'getStateInstance/');
    }

    // Метод sendMessage
    async sendMessage(idInstance, apiTokenInstance, chatId, message) {
        const body = {
            chatId: `${chatId}@c.us`,
            message: message
        };
        return await this.makeApiRequest('POST', idInstance, apiTokenInstance, 'sendMessage/', body);
    }

    // Метод sendFileByUrl
    async sendFileByUrl(idInstance, apiTokenInstance, chatId, urlFile, fileName) {
        const body = {
            chatId: `${chatId}@c.us`,
            urlFile: urlFile,
            fileName: fileName || this.getFileNameFromUrl(urlFile)
        };
        return await this.makeApiRequest('POST', idInstance, apiTokenInstance, 'sendFileByUrl/', body);
    }

    // Вспомогательная функция для получения имени файла из URL
    getFileNameFromUrl(url) {
        return url.split('/').pop() || 'file';
    }
}

// Создаем экземпляр сервиса
const greenApi = new GreenApiService();

// Функция для получения данных из полей ввода
function getCredentials() {
    const idInstance = document.getElementById('idInstance').value;
    const apiTokenInstance = document.getElementById('apiTokenInstance').value;
    
    if (!idInstance || !apiTokenInstance) {
        alert('Пожалуйста, заполните idInstance и apiTokenInstance');
        return null;
    }
    
    return { idInstance, apiTokenInstance };
}

// Функция для вывода результата
function displayResult(result) {
    const resultTextarea = document.getElementById('apiResponse');
    resultTextarea.value = typeof result === 'object' 
        ? JSON.stringify(result, null, 2) 
        : result;
}

// Функции для вызовов API (привязаны к кнопкам в HTML)

async function callGetSettings() {
    const credentials = getCredentials();
    if (!credentials) return;

    const phone = document.getElementById('getSettingsPhone').value;
    if (!phone) {
        alert('Пожалуйста, введите номер телефона');
        return;
    }

    displayResult('Запрос выполняется...');
    
    const result = await greenApi.getSettings(
        credentials.idInstance, 
        credentials.apiTokenInstance
    );
    
    displayResult(result);
}

async function callGetStateInstance() {
    const credentials = getCredentials();
    if (!credentials) return;

    displayResult('Запрос выполняется...');
    
    const result = await greenApi.getStateInstance(
        credentials.idInstance, 
        credentials.apiTokenInstance
    );
    
    displayResult(result);
}

async function callSendMessage() {
    const credentials = getCredentials();
    if (!credentials) return;

    const phone = document.getElementById('sendMessagePhone').value;
    const message = document.getElementById('sendMessageText').value;

    if (!phone || !message) {
        alert('Пожалуйста, заполните номер телефона и текст сообщения');
        return;
    }

    displayResult('Запрос выполняется...');
    
    const result = await greenApi.sendMessage(
        credentials.idInstance, 
        credentials.apiTokenInstance,
        phone,
        message
    );
    
    displayResult(result);
}

async function callSendFileByUrl() {
    const credentials = getCredentials();
    if (!credentials) return;

    const phone = document.getElementById('sendFilePhone').value;
    const fileUrl = document.getElementById('sendFileUrl').value;

    if (!phone || !fileUrl) {
        alert('Пожалуйста, заполните номер телефона и URL файла');
        return;
    }

    displayResult('Запрос выполняется...');
    
    const result = await greenApi.sendFileByUrl(
        credentials.idInstance, 
        credentials.apiTokenInstance,
        phone,
        fileUrl
    );
    
    displayResult(result);
}

// Автозаполнение полей для тестирования (можно удалить в финальной версии)
document.addEventListener('DOMContentLoaded', function() {
    // Автозаполняем поля для удобства тестирования
    document.getElementById('idInstance').value = '7105396798';
    document.getElementById('apiTokenInstance').value = 'b48edb1f6ecb4d8aa362d1c15eef74d7db8047b6cfad427fb2';
    
    // Заполняем тестовые данные для методов
    document.getElementById('getSettingsPhone').value = '77083910561';
    document.getElementById('sendMessagePhone').value = '77083910561';
    document.getElementById('sendMessageText').value = 'Привет! Это тестовое сообщение из GREEN-API';
    document.getElementById('sendFilePhone').value = '77083910561';
    document.getElementById('sendFileUrl').value = 'https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png';
});
