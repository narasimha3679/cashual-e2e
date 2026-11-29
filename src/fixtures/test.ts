import {test as base, expect} from '@playwright/test';
import {DashboardPage} from '../pages/dashboard.page';
import { ClientsPage } from '../pages/clients.page';

type Fixtures = {
    dashboardPage: DashboardPage;
    clientsPage: ClientsPage;
}

export const test = base.extend<Fixtures>({
    dashboardPage: async ({page}, use) => {
        await use(new DashboardPage(page));
    },

    clientsPage: async ({page}, use) => {
        await use(new ClientsPage(page));
    }

});

export {expect};