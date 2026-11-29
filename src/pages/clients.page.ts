import { Locator, Page } from "@playwright/test";

export class ClientsPage {
    readonly heading: Locator;
    readonly addClientButton: Locator;
    readonly clientNameInput: Locator;
    readonly clientContactPersonInput: Locator;
    readonly clientEmailInput: Locator;
    readonly createClientButton: Locator;
    readonly updateClientButton: Locator;




    constructor(private readonly page: Page) {

        this.heading = page.getByRole('heading', { level: 1, name: 'Clients' });
        this.addClientButton = page.getByRole('button', { name: 'Add Client' });
        this.clientNameInput = page.getByRole('textbox', { name: 'Company Name' });
        this.clientContactPersonInput = page.getByRole('textbox', { name: 'Contact Person' });
        this.clientEmailInput = page.getByRole('textbox', { name: 'Email' });
        this.createClientButton = page.getByRole('button', { name: 'Create Client' });
        this.updateClientButton = page.getByRole('button', { name: 'Update Client' });
    }

    async open() {
        await this.page.goto('/clients')
    }

    clientCard(name: string): Locator {
        return this.page
            .getByRole('heading', { level: 3, name, exact: true })
            .locator('..')
            .locator('..');
    }

    async deleteClient(name: string): Promise<void> {
        this.page.once('dialog', (dialog) => dialog.accept());
        await this.clientCard(name).getByRole('button', { name: 'Delete' }).click();
    }

}