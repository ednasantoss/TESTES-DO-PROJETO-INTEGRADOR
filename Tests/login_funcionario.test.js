const { Builder, By, until } = require('selenium-webdriver');

jest.setTimeout(30000);

function pausa(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

describe('Feature: Login de funcionario', () => {
    let driver;

    beforeEach(async () => {
        driver = await new Builder().forBrowser('chrome').build();
        await driver.manage().window().maximize();
    });

    afterEach(async () => {
        await pausa(1000);
        await driver.quit();
    });

    test('Login com funcionario sem cadastro deve exibir mensagem de erro', async () => {
        await driver.get('http://localhost:9090/assets/pages/login-funcionario.html');
        await pausa(1000);

        const campoEmail = await driver.wait(until.elementLocated(By.id('email')), 5000);
        await driver.wait(until.elementIsVisible(campoEmail), 5000);
        const campoSenha = await driver.findElement(By.id('senha'));

        await campoEmail.sendKeys('roberto@mecanica.com');
        await pausa(800);
        await campoSenha.sendKeys('senhaerrada123');
        await pausa(800);

        const botaoEntrar = await driver.findElement(By.css('button[type="submit"]'));
        await botaoEntrar.click();
        await pausa(1000);

        await driver.wait(until.alertIsPresent(), 5000);
        const alerta = await driver.switchTo().alert();
        const texto = await alerta.getText();

        expect(texto.length).toBeGreaterThan(0);
        await pausa(1000);
        await alerta.accept();
    });

    test('Login com email e senha válidos deve redirecionar para o painel', async () => {
        await driver.get('http://localhost:9090/assets/pages/login-funcionario.html');
        await pausa(1000);

        const campoEmail = await driver.wait(until.elementLocated(By.id('email')), 5000);
        await driver.wait(until.elementIsVisible(campoEmail), 5000);
        const campoSenha = await driver.findElement(By.id('senha'));

        await campoEmail.sendKeys('admin@teste.com');
        await pausa(800);
        await campoSenha.sendKeys('987654321');
        await pausa(800);

        const botaoEntrar = await driver.findElement(By.css('button[type="submit"]'));
        await botaoEntrar.click();
        await pausa(1000);

        await driver.wait(until.urlContains('dashboard-funcionario.html'), 5000);
        await pausa(1500);
        const urlAtual = await driver.getCurrentUrl();

        expect(urlAtual).toContain('dashboard-funcionario.html');
    });

    test('Login com email válido e senha inválida deve exibir mensagem de erro', async () => {
        await driver.get('http://localhost:9090/assets/pages/login-funcionario.html');
        await pausa(1000);

        const campoEmail = await driver.wait(until.elementLocated(By.id('email')), 5000);
        await driver.wait(until.elementIsVisible(campoEmail), 5000);
        const campoSenha = await driver.findElement(By.id('senha'));

        await campoEmail.sendKeys('admin@teste.com');
        await pausa(800);
        await campoSenha.sendKeys('senhaTotalmenteErrada');
        await pausa(800);

        const botaoEntrar = await driver.findElement(By.css('button[type="submit"]'));
        await botaoEntrar.click();
        await pausa(1000);

        await driver.wait(until.alertIsPresent(), 5000);
        const alerta = await driver.switchTo().alert();
        const texto = await alerta.getText();

        expect(texto.length).toBeGreaterThan(0);
        await pausa(1000);
        await alerta.accept();
    });
});