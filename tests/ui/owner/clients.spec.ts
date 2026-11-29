import { test, expect } from '../../../src/fixtures/test'
import { getTimestamp } from '../../../src/helpers/util';

test('verify user can create, edit and delete client', { tag: '@regression' }, async ({ clientsPage }) => {

    const stamp = getTimestamp();
    const clientName = `E2E-client-${stamp}`;
    const clientEmail = `E2E-email-${stamp}@example.com`;
    const updatedEmail = `E2E-email-edited-${stamp}@example.com`;
    let created = false;

    try {
        await clientsPage.open();
        await expect(clientsPage.heading).toBeVisible()
        // create with clientName + clientEmail
        await clientsPage.addClientButton.click()
        await clientsPage.clientNameInput.fill(clientName)

        await clientsPage.clientContactPersonInput.fill('E2E-contact-person' + getTimestamp())
        await clientsPage.clientEmailInput.fill(clientEmail)
        await clientsPage.createClientButton.click()
        created = true;
        await expect(clientsPage.clientCard(clientName)).toBeVisible();

        // edit the EMAIL, keep the name
        await clientsPage.clientCard(clientName).getByRole('button', { name: 'Edit' }).click();
        await clientsPage.clientEmailInput.fill(updatedEmail);
        await clientsPage.updateClientButton.click();
        await expect(clientsPage.clientCard(clientName)).toContainText(updatedEmail);

        // delete
        await clientsPage.deleteClient(clientName);
        await expect(clientsPage.clientCard(clientName)).toHaveCount(0);
        created = false;
    } finally {
        if (created) {
            await clientsPage.deleteClient(clientName).catch(() => { });
        }
    }
})


