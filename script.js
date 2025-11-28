// Базовые функции для работы с API
class GreenApiService {
    constructor() {
        this.apiUrl = '';
    }

    // Формируем базовый URL для API запросов (ИСПРАВЛЕНО)
getBaseUrl(idInstance) {
    // Для твоего idInstance 7105396798 используем 7105.api.green-api.com
    // Преобразуем в строку и берем первые 4 цифры
    const idStr = idInstance.toString();
    const subdomain = idStr.substring(0, 4);
    console.log('Subdomain:', subdomain); // Должно быть "7105"
    return `https://${subdomain}.api.green-api.com`;
}

    // Общая функция для выполнения API запросов (ИСПРАВЛЕНО)
    async makeApiRequest(method, idInstance, apiTokenInstance, endpoint, body = null) {
        const baseUrl = this.getBaseUrl(idInstance);
        // Правильный формат URL согласно документации GREEN-API
        const url = `${baseUrl}/waInstance${idInstance}/${endpoint}/${apiTokenInstance}`;
        
        console.log('URL:', url); // Для отладки
        
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (body && method === 'POST') {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error:', error);
            return { 
                error: true,
                message: error.message,
                details: 'Проверьте URL, параметры подключения и сетевые настройки'
            };
        }
    }

    // Метод getSettings
    async getSettings(idInstance, apiTokenInstance) {
        return await this.makeApiRequest('GET', idInstance, apiTokenInstance, 'getSettings');
    }

    // Метод getStateInstance
    async getStateInstance(idInstance, apiTokenInstance) {
        return await this.makeApiRequest('GET', idInstance, apiTokenInstance, 'getStateInstance');
    }

    // Метод sendMessage
    async sendMessage(idInstance, apiTokenInstance, chatId, message) {
        const body = {
            chatId: this.formatChatId(chatId),
            message: message
        };
        return await this.makeApiRequest('POST', idInstance, apiTokenInstance, 'sendMessage', body);
    }

    // Метод sendFileByUrl
    async sendFileByUrl(idInstance, apiTokenInstance, chatId, urlFile, fileName) {
        const body = {
            chatId: this.formatChatId(chatId),
            urlFile: urlFile,
            fileName: fileName || this.getFileNameFromUrl(urlFile)
        };
        return await this.makeApiRequest('POST', idInstance, apiTokenInstance, 'sendFileByUrl', body);
    }

    // Форматирование номера телефона
    formatChatId(phone) {
        // Убираем все нецифровые символы
        const cleanPhone = phone.replace(/\D/g, '');
        return `${cleanPhone}@c.us`;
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
    const idInstance = document.getElementById('idInstance').value.trim();
    const apiTokenInstance = document.getElementById('apiTokenInstance').value.trim();
    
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

// Функции для вызовов API

async function callGetSettings() {
    const credentials = getCredentials();
    if (!credentials) return;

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

    const phone = document.getElementById('sendMessagePhone').value.trim();
    const message = document.getElementById('sendMessageText').value.trim();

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

    const phone = document.getElementById('sendFilePhone').value.trim();
    const fileUrl = document.getElementById('sendFileUrl').value.trim();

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

// Автозаполнение полей для тестирования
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
