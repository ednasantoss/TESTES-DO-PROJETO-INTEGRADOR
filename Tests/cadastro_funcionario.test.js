const { Builder, By, until } = require('selenium-webdriver');

jest.setTimeout(30000);

function pausa(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

describe('Feature: cadastro_funcionario', () => {
    let driver;

    async function fazerLoginComoAdmin() {
        await driver.get('http://localhost:9090/assets/pages/login-funcionario.html');
        const campoEmail = await driver.wait(until.elementLocated(By.id('email')), 5000);
        await driver.wait(until.elementIsVisible(campoEmail), 5000);
        await campoEmail.sendKeys('admin@teste.com');
        await driver.findElement(By.id('senha')).sendKeys('987654321');
        await driver.findElement(By.css('button[type="submit"]')).click();
        await driver.wait(until.urlContains('dashboard-funcionario.html'), 5000);
        await pausa(1500);

        await driver.get('http://localhost:9090/assets/pages/cadastro-funcionario.html');

        const campoNomeCheck = await driver.wait(until.elementLocated(By.id('nome')), 8000);
        await driver.wait(until.elementIsVisible(campoNomeCheck), 5000);
        await pausa(1500);
    }

    beforeEach(async () => {
        driver = await new Builder().forBrowser('chrome').build();
        await driver.manage().window().maximize();
        await fazerLoginComoAdmin();
    });

    afterEach(async () => {
        await pausa(1000);
        await driver.quit();
    });

    test('Cadastrar funcionario com email já existente deve exibir mensagem de erro', async () => {
        const campoNome = await driver.wait(until.elementLocated(By.id('nome')), 5000);
        await driver.wait(until.elementIsVisible(campoNome), 5000);

        await campoNome.sendKeys('Funcionario Duplicado');
        await pausa(700);
        await driver.findElement(By.id('email')).sendKeys('admin@teste.com');
        await pausa(700);
        await driver.findElement(By.id('senha')).sendKeys('123456');
        await pausa(700);

        const selectCargo = await driver.findElement(By.id('cargo'));
        await selectCargo.findElement(By.css('option:not([disabled])')).click();
        await pausa(700);

        const campoEmailCadastro = await driver.findElement(By.id('email'));
        const valorDigitado = await campoEmailCadastro.getAttribute('value');
        console.log('Valor no campo email antes do submit:', valorDigitado);

        const botaoCadastrar = await driver.findElement(By.css('button[type="submit"]'));
        await botaoCadastrar.click();
        await pausa(1000);

        await driver.wait(until.alertIsPresent(), 5000);
        const alerta = await driver.switchTo().alert();
        const texto = await alerta.getText();

        expect(texto.length).toBeGreaterThan(0);
        await pausa(1000);
        await alerta.accept();
    });

    test('Cadastrar funcionario com dados válidos deve exibir mensagem de sucesso', async () => {
        const campoNome = await driver.wait(until.elementLocated(By.id('nome')), 5000);
        await driver.wait(until.elementIsVisible(campoNome), 5000);

        const emailUnico = `teste${Date.now()}@mecanica.com`;

        await campoNome.sendKeys('Funcionario Teste Automatizado');
        await pausa(700);
        await driver.findElement(By.id('email')).sendKeys(emailUnico);
        await pausa(700);
        await driver.findElement(By.id('senha')).sendKeys('123456');
        await pausa(700);

        const selectCargo = await driver.findElement(By.id('cargo'));
        await selectCargo.findElement(By.css('option:not([disabled])')).click();
        await pausa(700);

        const campoEmailCadastro = await driver.findElement(By.id('email'));
        const valorDigitado = await campoEmailCadastro.getAttribute('value');
        console.log('Valor no campo email antes do submit:', valorDigitado);

        const botaoCadastrar = await driver.findElement(By.css('button[type="submit"]'));
        await botaoCadastrar.click();
        await pausa(1000);

        await driver.wait(until.alertIsPresent(), 5000);
        const alerta = await driver.switchTo().alert();
        const texto = await alerta.getText();

        expect(texto.toLowerCase()).toContain('sucesso');
        await pausa(1000);
        await alerta.accept();
    });

    test('Cadastrar funcionario sem preencher o email deve exibir mensagem de validação', async () => {
        const campoNome = await driver.wait(until.elementLocated(By.id('nome')), 5000);
        await driver.wait(until.elementIsVisible(campoNome), 5000);

        await campoNome.sendKeys('Funcionario Sem Email');
        await pausa(700);
        await driver.findElement(By.id('senha')).sendKeys('123456');
        await pausa(700);

        const selectCargo = await driver.findElement(By.id('cargo'));
        await selectCargo.findElement(By.css('option:not([disabled])')).click();
        await pausa(700);

        const campoEmailCadastro = await driver.findElement(By.id('email'));
        const valorDigitado = await campoEmailCadastro.getAttribute('value');
        console.log('Valor no campo email antes do submit:', valorDigitado); 

        const botaoCadastrar = await driver.findElement(By.css('button[type="submit"]'));
        await botaoCadastrar.click();
        await pausa(1000);

        const campoEmail = await driver.findElement(By.id('email'));
        const validationMessage = await campoEmail.getAttribute('validationMessage');

        expect(validationMessage.length).toBeGreaterThan(0);
        await pausa(1500);
    });
});