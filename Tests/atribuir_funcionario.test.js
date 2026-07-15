const { Builder, By, until } = require('selenium-webdriver');

jest.setTimeout(30000);

function pausa(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

describe('Feature: atribuir_funcionario', () => {
    let driver;

    async function fazerLoginComoAdmin() {
        await driver.get('http://localhost:9090/assets/pages/login-funcionario.html');
        const campoEmail = await driver.wait(until.elementLocated(By.id('email')), 5000);
        await driver.wait(until.elementIsVisible(campoEmail), 5000);
        await campoEmail.sendKeys('admin@teste.com');
        await driver.findElement(By.id('senha')).sendKeys('987654321');
        await driver.findElement(By.css('button[type="submit"]')).click();
        await driver.wait(until.urlContains('dashboard-funcionario.html'), 5000);
        await pausa(1000);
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

    test('Tentar atribuir sem selecionar funcionario deve exibir mensagem de validação', async () => {
        const tabela = await driver.wait(until.elementLocated(By.id('tabelaOrdensServico')), 8000);
        await driver.wait(until.elementIsVisible(tabela), 5000);
        await pausa(1000);

        const botaoAtribuir = await driver.wait(
            until.elementLocated(By.xpath('//button[contains(text(),"Atribuir")]')),
            8000
        );
        await botaoAtribuir.click();
        await pausa(1000);

        const modal = await driver.wait(until.elementLocated(By.id('modalFuncionario')), 5000);
        await driver.wait(until.elementIsVisible(modal), 5000);

        const select = await driver.findElement(By.id('selectFuncionario'));
        await driver.wait(async () => {
            const options = await select.findElements(By.css('option'));
            return options.length > 0;
        }, 5000);
        await pausa(1000);

        const botaoSalvar = await driver.findElement(By.id('btnSalvarFuncionario'));
        await botaoSalvar.click();
        await pausa(1000);

        await driver.wait(until.alertIsPresent(), 5000);
        const alerta = await driver.switchTo().alert();
        const texto = await alerta.getText();

        expect(texto).toContain('Selecione um Funcionario');
        await pausa(1000);
        await alerta.accept();
    });

    test('Atribuir um funcionario a um chamado deve exibir mensagem de sucesso', async () => {
        const tabela = await driver.wait(until.elementLocated(By.id('tabelaOrdensServico')), 8000);
        await driver.wait(until.elementIsVisible(tabela), 5000);
        await pausa(1000);

        const botaoAtribuir = await driver.wait(
            until.elementLocated(By.xpath('//button[contains(text(),"Atribuir")]')),
            8000
        );
        await botaoAtribuir.click();
        await pausa(1000);

        const select = await driver.wait(until.elementLocated(By.id('selectFuncionario')), 5000);
        await driver.wait(async () => {
            const options = await select.findElements(By.css('option'));
            return options.length > 1;
        }, 5000);
        await pausa(800);

        const options = await select.findElements(By.css('option'));
        await options[1].click(); 
        await pausa(1000);

        const valorSelecionado = await select.getAttribute('value');
        expect(valorSelecionado).toBeTruthy(); 

        const botaoSalvar = await driver.findElement(By.id('btnSalvarFuncionario'));
        await botaoSalvar.click();
        await pausa(1000);

        await driver.wait(until.alertIsPresent(), 5000);
        const alerta = await driver.switchTo().alert();
        const texto = await alerta.getText();

        expect(texto.toLowerCase()).toContain('sucesso');
        await pausa(1000);
        await alerta.accept();
    });

    test('Cancelar atribuição fecha o modal corretamente', async () => {
        const tabela = await driver.wait(until.elementLocated(By.id('tabelaOrdensServico')), 8000);
        await driver.wait(until.elementIsVisible(tabela), 5000);
        await pausa(1000);

        const botaoAtribuir = await driver.wait(
            until.elementLocated(By.xpath('//button[contains(text(),"Atribuir")]')),
            8000
        );
        await botaoAtribuir.click();
        await pausa(1000);

        const modal = await driver.wait(until.elementLocated(By.id('modalFuncionario')), 5000);
        await driver.wait(until.elementIsVisible(modal), 5000);
        await pausa(800);

        const botaoCancelar = await driver.findElement(By.id('btnCancelarFuncionario'));
        await botaoCancelar.click();
        await pausa(1000);

        await driver.wait(async () => {
            const display = await modal.getCssValue('display');
            return display === 'none';
        }, 5000);

        const displayFinal = await modal.getCssValue('display');
        expect(displayFinal).toBe('none');
        await pausa(1000);
    });
});